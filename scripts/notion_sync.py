#!/usr/bin/env python3
"""
Notion -> data/posts.json 동기화 스크립트 (표준 라이브러리 전용)

지원 모드:
1. --export-dir <경로> : 노션 'Markdown & CSV' 내보내기 폴더의 .md 파일을 재귀 변환
2. --api               : NOTION_TOKEN 및 NOTION_DATABASE_ID / NOTION_PAGE_ID 기반 공식 API 연동
"""

from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import shutil
import sys
import urllib.error
import urllib.request
from pathlib import Path
from typing import Any

NOTION_API_BASE = "https://api.notion.com/v1"
NOTION_VERSION = "2022-06-28"

CATEGORIES = (
    "AI 모델 & 툴 허브",
    "프롬프트 & Gems 스튜디오",
    "AI 크리에이티브 제작실",
    "AI 영상 작품 & 강의자료",
)

KNOWN_TOOLS = (
    "Gemini",
    "Google Flow",
    "AI Studio",
    "Whisk",
    "Veo 3",
    "Suno",
    "Vrew",
    "Midjourney",
    "Runway",
    "Kling",
    "Sora",
)

NOTION_HASH_RE = re.compile(r"\s+([0-9a-fA-F]{32})$")


def strip_notion_hash(stem: str) -> tuple[str, str]:
    """파일명 끝의 노션 32자리 해시 ID를 분리해 (깨끗한 제목, 해시)를 반환합니다."""
    match = NOTION_HASH_RE.search(stem)
    if match:
        clean_title = stem[: match.start()].strip()
        return clean_title or stem, match.group(1).lower()
    return stem.strip(), ""


def make_slug(text: str, fallback_id: str) -> str:
    """영문/숫자/한글 기반 URL 슬러그를 생성합니다."""
    slug = re.sub(r"[^\w\s-]", "", text.lower(), flags=re.UNICODE)
    slug = re.sub(r"[\s_]+", "-", slug).strip("-")
    return slug or fallback_id


def detect_tools(text: str) -> list[str]:
    """본문과 제목에서 사용된 AI 도구 키워드를 추출합니다."""
    lower_text = text.lower()
    found = [tool for tool in KNOWN_TOOLS if tool.lower() in lower_text]
    return found or ["Gemini"]


def classify_post(title: str, content: str) -> tuple[str, str]:
    """제목과 본문 키워드를 분석해 4대 대분류와 세부 분류를 자동 판별합니다."""
    combined = f"{title}\n{content}".lower()

    if any(k in combined for k in ("gem", "gems", "프롬프트", "prompt", "flow agent", "에이전트")):
        sub = "커스텀 Gem 제작" if "gem" in combined else "프롬프트 워크플로우"
        return "프롬프트 & Gems 스튜디오", sub

    if any(k in combined for k in ("강의", "특강", "학기", "커리큘럼", "킨츠기", "새장", "굿윌헌팅", "금강경", "심리")):
        if any(k in combined for k in ("강의", "특강", "학기", "커리큘럼", "쇼츠 영상 만들기")):
            sub = "강의자료 · 커리큘럼"
        else:
            sub = "AI 단편 영화 & 심리 해석"
        return "AI 영상 작품 & 강의자료", sub

    if any(k in combined for k in ("veo", "영화음악", "스코어", "동영상 제작", "연출", "ost", "시네마틱")):
        sub = "AI 사운드 & 음악" if any(k in combined for k in ("suno", "영화음악", "ost", "스코어")) else "AI 영상 생성"
        return "AI 크리에이티브 제작실", sub

    if any(k in combined for k in ("디렉터리", "directory", "tools", "툴 허브", "비교", "가이드", "생태계")):
        return "AI 모델 & 툴 허브", "AI Tools 디렉터리"

    return "AI 크리에이티브 제작실", "제작 노트"


def extract_prompt_snippet(content: str) -> str:
    """코드 블록(```)이나 'Prompt:' 라인에서 대표 프롬프트 스니펫을 추출합니다."""
    code_match = re.search(r"```(?:\w+)?\s*\n(.*?)```", content, re.DOTALL)
    if code_match:
        return code_match.group(1).strip()

    for line in content.splitlines():
        stripped = line.strip()
        if stripped.lower().startswith(("prompt:", "프롬프트:")):
            return stripped.split(":", 1)[1].strip()
    return ""


def extract_summary(content: str, title: str) -> str:
    """본문의 첫 번째 일반 문단을 요약으로 추출합니다."""
    in_code = False
    for raw_line in content.splitlines():
        line = raw_line.strip()
        if line.startswith("```"):
            in_code = not in_code
            continue
        if in_code or not line:
            continue
        if line.startswith(("#", "-", "*", ">", "|")):
            continue
        cleaned = re.sub(r"\*\*(.+?)\*\*", r"\1", line)
        return cleaned[:180] + ("..." if len(cleaned) > 180 else "")
    return f"{title} 아카이브 노트."


def extract_media_url(content: str) -> str:
    """본문 내 첫 번째 외부 URL 또는 마크다운 이미지/링크 URL을 추출합니다."""
    match = re.search(r"https?://[^\s\)\]>\"']+", content)
    return match.group(0) if match else ""


def parse_markdown_file(md_path: Path, index: int) -> dict[str, Any]:
    """노션 내보내기 .md 파일 1개를 표준 스키마 dict로 변환합니다."""
    raw_text = md_path.read_text(encoding="utf-8-sig")
    clean_stem, notion_hash = strip_notion_hash(md_path.stem)

    lines = raw_text.splitlines()
    title = clean_stem
    body_lines = lines

    for idx, line in enumerate(lines):
        stripped = line.strip()
        if stripped.startswith("# "):
            title = stripped[2:].strip() or clean_stem
            body_lines = lines[idx + 1 :]
            break

    content = "\n".join(body_lines).strip()
    category, sub_category = classify_post(title, content)
    tools_used = detect_tools(f"{title}\n{content}")
    prompt_snippet = extract_prompt_snippet(content)
    summary = extract_summary(content, title)
    media_url = extract_media_url(content)

    mtime = dt.datetime.fromtimestamp(md_path.stat().st_mtime).strftime("%Y-%m-%d")
    post_id = f"notion-{notion_hash[:8]}" if notion_hash else f"post-{index:03d}"

    return {
        "id": post_id,
        "slug": make_slug(title, post_id),
        "category": category,
        "subCategory": sub_category,
        "title": title,
        "summary": summary,
        "toolsUsed": tools_used,
        "mediaUrl": media_url,
        "promptSnippet": prompt_snippet,
        "updatedAt": mtime,
        "content": content,
    }


def sync_from_export_dir(export_dir: Path) -> list[dict[str, Any]]:
    """지정된 노션 내보내기 폴더에서 모든 .md 파일을 재귀 탐색해 변환합니다."""
    if not export_dir.exists() or not export_dir.is_dir():
        raise FileNotFoundError(f"내보내기 폴더를 찾을 수 없습니다: {export_dir}")

    md_files = sorted(export_dir.rglob("*.md"))
    if not md_files:
        raise ValueError(f"마크다운(.md) 파일이 없습니다: {export_dir}")

    return [parse_markdown_file(md_path, idx) for idx, md_path in enumerate(md_files, start=1)]


# ============================================================================
# Notion Official API (--api)
# ============================================================================
def notion_request(endpoint: str, token: str, method: str = "GET", payload: dict[str, Any] | None = None) -> dict[str, Any]:
    url = f"{NOTION_API_BASE}{endpoint}"
    headers = {
        "Authorization": f"Bearer {token}",
        "Notion-Version": NOTION_VERSION,
        "Content-Type": "application/json",
    }
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, headers=headers, method=method)

    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", errors="replace")
        raise RuntimeError(f"Notion API 오류 ({exc.code}): {detail}") from exc


def rich_text_to_plain(rich_items: list[dict[str, Any]]) -> str:
    return "".join(item.get("plain_text", "") for item in rich_items)


def fetch_page_markdown(page_id: str, token: str) -> str:
    """페이지 하위 블록을 조회해 간단한 마크다운 텍스트로 직렬화합니다."""
    data = notion_request(f"/blocks/{page_id}/children?page_size=100", token)
    lines: list[str] = []

    for block in data.get("results", []):
        btype = block.get("type", "")
        bobj = block.get(btype, {})
        text = rich_text_to_plain(bobj.get("rich_text", []))

        if btype == "heading_1":
            lines.append(f"# {text}")
        elif btype == "heading_2":
            lines.append(f"## {text}")
        elif btype == "heading_3":
            lines.append(f"### {text}")
        elif btype in ("bulleted_list_item", "numbered_list_item"):
            lines.append(f"- {text}")
        elif btype == "code":
            lang = bobj.get("language", "")
            lines.append(f"```{lang}\n{text}\n```")
        elif text:
            lines.append(text)

    return "\n\n".join(lines).strip()


def extract_page_title(page: dict[str, Any]) -> str:
    props = page.get("properties", {})
    for prop in props.values():
        if prop.get("type") == "title":
            title_text = rich_text_to_plain(prop.get("title", []))
            if title_text:
                return title_text
    return "제목 없음"


def page_to_post(page: dict[str, Any], token: str, index: int) -> dict[str, Any]:
    page_id = page.get("id", f"page-{index:03d}")
    title = extract_page_title(page)
    content = fetch_page_markdown(page_id, token)
    category, sub_category = classify_post(title, content)

    props = page.get("properties", {})
    cat_prop = props.get("Category") or props.get("카테고리")
    if cat_prop and cat_prop.get("type") == "select" and cat_prop.get("select"):
        candidate = cat_prop["select"].get("name", "")
        if candidate in CATEGORIES:
            category = candidate

    updated_raw = page.get("last_edited_time", "")
    updated_at = updated_raw[:10] if len(updated_raw) >= 10 else dt.date.today().isoformat()
    short_id = f"notion-{page_id.replace('-', '')[:8]}"

    return {
        "id": short_id,
        "slug": make_slug(title, short_id),
        "category": category,
        "subCategory": sub_category,
        "title": title,
        "summary": extract_summary(content, title),
        "toolsUsed": detect_tools(f"{title}\n{content}"),
        "mediaUrl": extract_media_url(content),
        "promptSnippet": extract_prompt_snippet(content),
        "updatedAt": updated_at,
        "content": content,
    }


def sync_from_api() -> list[dict[str, Any]]:
    token = os.environ.get("NOTION_TOKEN", "").strip()
    database_id = os.environ.get("NOTION_DATABASE_ID", "").strip()
    page_id = os.environ.get("NOTION_PAGE_ID", "").strip()

    if not token:
        raise EnvironmentError("환경변수 NOTION_TOKEN이 설정되어 있지 않습니다.")
    if not database_id and not page_id:
        raise EnvironmentError("NOTION_DATABASE_ID 또는 NOTION_PAGE_ID 중 하나를 설정해야 합니다.")

    if database_id:
        res = notion_request(f"/databases/{database_id}/query", token, method="POST", payload={})
        pages = res.get("results", [])
        return [page_to_post(p, token, idx) for idx, p in enumerate(pages, start=1)]

    page = notion_request(f"/pages/{page_id}", token)
    return [page_to_post(page, token, 1)]


# ============================================================================
# Safe Backup & Write
# ============================================================================
def write_posts_with_backup(posts: list[dict[str, Any]], output_path: Path) -> Path | None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    backup_path: Path | None = None

    if output_path.exists():
        backup_path = output_path.with_name("posts.backup.json")
        shutil.copy2(output_path, backup_path)

    output_path.write_text(json.dumps(posts, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return backup_path


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="노션 내보내기 폴더 또는 Notion API 데이터를 data/posts.json으로 동기화합니다."
    )
    mode_group = parser.add_mutually_exclusive_group(required=True)
    mode_group.add_argument(
        "--export-dir",
        type=Path,
        help="노션 'Markdown & CSV' 내보내기 폴더 경로",
    )
    mode_group.add_argument(
        "--api",
        action="store_true",
        help="NOTION_TOKEN 및 NOTION_DATABASE_ID(또는 NOTION_PAGE_ID)를 이용한 Notion API 동기화",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=Path("data/posts.json"),
        help="출력 JSON 파일 경로 (기본값: data/posts.json)",
    )
    return parser


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    try:
        if args.export_dir is not None:
            posts = sync_from_export_dir(args.export_dir)
        else:
            posts = sync_from_api()

        backup_path = write_posts_with_backup(posts, args.output)
        print(f"[완료] {len(posts)}개 항목을 '{args.output}'에 저장했습니다.")
        if backup_path:
            print(f"[백업] 기존 파일을 '{backup_path}'에 백업했습니다.")
        return 0
    except Exception as exc:
        print(f"[오류] {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
