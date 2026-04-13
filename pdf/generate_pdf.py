#!/usr/bin/env python3
"""
Генератор PDF молитвослова
==========================

Использование:
    python3 generate_pdf.py prayer-book-ru.json
    python3 generate_pdf.py prayer-book-fa.json --rtl
    python3 generate_pdf.py prayer-book-az.json --output my-book.pdf

Входные данные:
    JSON-файл, экспортированный из редактора молитвослова.

Выходные данные:
    PDF-файл с одной молитвой на страницу и страницами-разделителями.

Зависимости:
    pip install reportlab arabic-reshaper python-bidi pypdf Pillow requests

Шрифты:
    - Кириллица/латиница: DejaVuSerif / DejaVuSans
    - Фарси/арабский: NotoNaskhArabic-Regular.ttf и NotoNaskhArabic-Bold.ttf
      желательно положить рядом со скриптом.
    - Если Noto Naskh Arabic не найден, будет использован DejaVuSans.

Структура PDF:
    1. Титульная страница
    2. Оглавление
    3. Для каждого раздела:
       a. Страница-разделитель (иконка + название)
       b. Одна молитва = одна страница

Примечания:
    - Для RTL (фарси/арабский) учитываются:
      * правильный шрифт
      * reshaping + bidi
      * правое выравнивание
      * линия под заголовком справа
      * локализация счётчика молитв
    - Emoji и некоторые проблемные символы убираются, чтобы не было квадратов в PDF.
"""

import json
import sys
import os
import argparse
import tempfile
import hashlib
import re
from pathlib import Path

from reportlab.lib.pagesizes import A5
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor, Color
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.enums import TA_LEFT, TA_RIGHT, TA_CENTER, TA_JUSTIFY
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle

# ── Попытка импорта для картинок ─────────────────────────────────────
try:
    import requests
    from PIL import Image
    from io import BytesIO
    HAS_IMAGE_SUPPORT = True
except ImportError:
    HAS_IMAGE_SUPPORT = False
    print("⚠️  Pillow / requests не найдены. Картинки не будут вставляться.")
    print("   Установите: pip install Pillow requests")

# Кэш загруженных картинок (чтобы не качать повторно)
_image_cache_dir = os.path.join(tempfile.gettempdir(), "prayer_book_images")

# ── Попытка импорта для RTL ──────────────────────────────────────────
try:
    import arabic_reshaper
    from bidi.algorithm import get_display
    HAS_BIDI = True
except ImportError:
    HAS_BIDI = False
    print("⚠️  arabic-reshaper / python-bidi не найдены. RTL-текст может отображаться неправильно.")
    print("   Установите: python3 -m pip install arabic-reshaper python-bidi")

# ── Константы ────────────────────────────────────────────────────────
PAGE_W, PAGE_H = A5  # 148 x 210 mm — компактный молитвослов
MARGIN = 15 * mm
CONTENT_W = PAGE_W - 2 * MARGIN
CONTENT_H = PAGE_H - 2 * MARGIN


def download_image(url: str) -> str | None:
    """Скачивает картинку (или берёт локальный файл), кэширует, возвращает путь."""
    if not url or not url.strip():
        return None

    url = url.strip()

    # Локальный файл
    if not url.startswith("http"):
        if os.path.exists(url):
            return url
        return None

    if not HAS_IMAGE_SUPPORT:
        return None

    os.makedirs(_image_cache_dir, exist_ok=True)
    url_hash = hashlib.md5(url.encode("utf-8")).hexdigest()
    cached = os.path.join(_image_cache_dir, f"{url_hash}.jpg")

    if os.path.exists(cached) and os.path.getsize(cached) > 0:
        return cached

    try:
        print(f"   📷 Загрузка: {url[:70]}...")
        resp = requests.get(
            url,
            timeout=15,
            headers={"User-Agent": "PrayerBookGenerator/1.0"},
        )
        resp.raise_for_status()

        img = Image.open(BytesIO(resp.content))
        img = img.convert("RGB")

        max_w = 800
        if img.width > max_w:
            ratio = max_w / img.width
            img = img.resize((max_w, int(img.height * ratio)), Image.LANCZOS)

        img.save(cached, "JPEG", quality=85)
        return cached
    except Exception as e:
        print(f"   ⚠️ Не удалось загрузить: {url[:60]}... ({e})")
        return None


def draw_image(
        c: canvas.Canvas,
        image_path: str,
        x: float,
        y: float,
        max_width: float,
        max_height: float,
) -> float:
    """
    Вставляет картинку, сохраняя пропорции.
    Возвращает Y после картинки.
    """
    try:
        img = Image.open(image_path)
        img_w, img_h = img.size

        ratio_w = max_width / img_w
        ratio_h = max_height / img_h
        ratio = min(ratio_w, ratio_h)

        draw_w = img_w * ratio
        draw_h = img_h * ratio

        draw_x = x + (max_width - draw_w) / 2

        if y - draw_h < MARGIN:
            return y

        c.drawImage(
            image_path,
            draw_x,
            y - draw_h,
            width=draw_w,
            height=draw_h,
            preserveAspectRatio=True,
            mask="auto",
            )
        return y - draw_h - 4 * mm
    except Exception as e:
        print(f"   ⚠️ Ошибка вставки картинки: {e}")
        return y


def strip_emoji(text: str) -> str:
    """
    Убирает emoji и часть проблемных символов — ReportLab не умеет их рендерить,
    из-за этого появляются квадраты.
    """
    if not text:
        return text

    text = str(text)

    emoji_pattern = re.compile(
        "["
        "\U0001F600-\U0001F64F"
        "\U0001F300-\U0001F5FF"
        "\U0001F680-\U0001F6FF"
        "\U0001F1E0-\U0001F1FF"
        "\U00002702-\U000027B0"
        "\U0000FE00-\U0000FE0F"
        "\U0001F900-\U0001F9FF"
        "\U0001FA00-\U0001FA6F"
        "\U0001FA70-\U0001FAFF"
        "\U00002600-\U000026FF"
        "\U0000200D"
        "]+",
        flags=re.UNICODE,
    )
    text = emoji_pattern.sub("", text)

    # Частые проблемные символы для PDF
    replacements = {
        "☦️": "",
        "⚡": "",
        "✨": "",
        "✝️": "",
        "⚔️": "",
        "⛪": "",
        "\u00A0": " ",
        "\u200f": "",
        "\u200e": "",
        "\u202a": "",
        "\u202b": "",
        "\u202c": "",
        "\u202d": "",
        "\u202e": "",
    }
    for src, dst in replacements.items():
        text = text.replace(src, dst)

    return text.strip()


def normalize_text(text: str) -> str:
    """Мягкая нормализация текста без ломания языка."""
    if not text:
        return text
    text = str(text)
    text = strip_emoji(text)
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    return text


# ── Регистрация шрифтов ──────────────────────────────────────────────
def find_font(name: str, search_dirs: list[str]) -> str | None:
    """Ищет шрифт по имени файла в списке директорий."""
    for d in search_dirs:
        if not os.path.isdir(d):
            continue
        for root, _dirs, files in os.walk(d):
            for f in files:
                if f == name:
                    return os.path.join(root, f)
    return None


def register_fonts(script_dir: str):
    """Регистрирует шрифты для кириллицы и арабского. Кроссплатформенно."""
    fonts: dict[str, str] = {}

    import platform
    system = platform.system()

    search_dirs = [script_dir]

    if system == "Darwin":  # macOS
        search_dirs += [
            "/Library/Fonts",
            "/System/Library/Fonts",
            "/System/Library/Fonts/Supplemental",
            os.path.expanduser("~/Library/Fonts"),
        ]
    elif system == "Windows":
        search_dirs += [
            os.path.join(os.environ.get("WINDIR", "C:\\Windows"), "Fonts"),
            os.path.expanduser("~\\AppData\\Local\\Microsoft\\Windows\\Fonts"),
        ]
    else:  # Linux
        search_dirs += [
            "/usr/share/fonts",
            "/usr/local/share/fonts",
            os.path.expanduser("~/.fonts"),
            os.path.expanduser("~/.local/share/fonts"),
        ]

    def has_cyrillic(font_path: str) -> bool:
        """Проверяет, есть ли кириллица в шрифте."""
        try:
            test_font = TTFont("_test_cyr_tmp", font_path)
            return bool(test_font.face.charWidths.get(0x0410))
        except Exception:
            return False

    # DejaVu Serif — основной для кириллицы / латиницы
    dejavu_serif = {
        "regular": "DejaVuSerif.ttf",
        "bold": "DejaVuSerif-Bold.ttf",
        "italic": "DejaVuSerif-Italic.ttf",
    }
    for style, filename in dejavu_serif.items():
        path = find_font(filename, search_dirs)
        if path:
            name = f"DejaVuSerif-{style}" if style != "regular" else "DejaVuSerif"
            pdfmetrics.registerFont(TTFont(name, path))
            fonts[f"serif_{style}"] = name

    # DejaVu Sans — fallback и арабская поддержка
    dejavu_sans = {
        "regular": "DejaVuSans.ttf",
        "bold": "DejaVuSans-Bold.ttf",
    }
    for style, filename in dejavu_sans.items():
        path = find_font(filename, search_dirs)
        if path:
            name = f"DejaVuSans-{style}" if style != "regular" else "DejaVuSans"
            pdfmetrics.registerFont(TTFont(name, path))
            fonts[f"sans_{style}"] = name

    # Fallback serif
    if "serif_regular" not in fonts:
        fallback_candidates = [
            ("LiberationSerif-Regular.ttf", "LiberationSerif-Bold.ttf", "LiberationSerif-Italic.ttf"),
            ("NotoSerif-Regular.ttf", "NotoSerif-Bold.ttf", "NotoSerif-Italic.ttf"),
            ("PTSerif-Regular.ttf", "PTSerif-Bold.ttf", "PTSerif-Italic.ttf"),
            ("Times New Roman.ttf", "Times New Roman Bold.ttf", "Times New Roman Italic.ttf"),
            ("Arial.ttf", "Arial Bold.ttf", "Arial Italic.ttf"),
            ("Georgia.ttf", "Georgia Bold.ttf", "Georgia Italic.ttf"),
        ]

        for reg, bold, italic in fallback_candidates:
            reg_path = find_font(reg, search_dirs)
            if reg_path and has_cyrillic(reg_path):
                pdfmetrics.registerFont(TTFont("FallbackSerif", reg_path))
                fonts["serif_regular"] = "FallbackSerif"

                bold_path = find_font(bold, search_dirs)
                if bold_path:
                    pdfmetrics.registerFont(TTFont("FallbackSerif-bold", bold_path))
                    fonts["serif_bold"] = "FallbackSerif-bold"
                else:
                    fonts["serif_bold"] = "FallbackSerif"

                italic_path = find_font(italic, search_dirs)
                if italic_path:
                    pdfmetrics.registerFont(TTFont("FallbackSerif-italic", italic_path))
                    fonts["serif_italic"] = "FallbackSerif-italic"
                else:
                    fonts["serif_italic"] = "FallbackSerif"

                print(f"   Используется шрифт: {reg} (кириллица ✓)")
                break
            elif reg_path:
                print(f"   Пропущен {reg} — нет кириллицы")

    # Если вообще нет serif — используем sans
    if "serif_regular" not in fonts and "sans_regular" in fonts:
        fonts["serif_regular"] = fonts["sans_regular"]
        fonts["serif_bold"] = fonts.get("sans_bold", fonts["sans_regular"])
        fonts["serif_italic"] = fonts["sans_regular"]
        print("   ⚠️ DejaVuSans используется для всего текста (serif не найден)")

    # Noto Naskh Arabic — предпочтительно для фарси/арабского
    for fname in ["NotoNaskhArabic-Regular.ttf", "NotoNaskhArabic-Bold.ttf"]:
        path = find_font(fname, search_dirs)
        if path:
            name = fname.replace(".ttf", "")
            pdfmetrics.registerFont(TTFont(name, path))
            if "Regular" in fname:
                fonts["arabic_regular"] = name
            else:
                fonts["arabic_bold"] = name

    # Если нет NotoNaskh — fallback на DejaVuSans
    if "arabic_regular" not in fonts and "sans_regular" in fonts:
        fonts["arabic_regular"] = fonts["sans_regular"]
    if "arabic_bold" not in fonts:
        fonts["arabic_bold"] = fonts.get("sans_bold", fonts.get("arabic_regular", "Helvetica-Bold"))

    if fonts:
        found = ", ".join(f"{k}: {v}" for k, v in sorted(fonts.items()))
        print(f"   Шрифты: {found}")
    else:
        print("⚠️  Шрифты не найдены! Установите DejaVu / Noto.")
        if system == "Darwin":
            print("   brew install --cask font-dejavu font-noto-serif font-noto-sans")
            print("   или скачайте вручную.")
        elif system == "Linux":
            print("   sudo apt install fonts-dejavu fonts-noto-core")
        print(f"   или положите .ttf файлы рядом со скриптом: {script_dir}")

    return fonts


# ── Утилиты ──────────────────────────────────────────────────────────
def process_rtl(text: str) -> str:
    """Обрабатывает RTL-текст для правильного отображения."""
    if not HAS_BIDI or not text:
        return text
    try:
        reshaped = arabic_reshaper.reshape(text)
        return get_display(reshaped)
    except Exception:
        return text


def hex_to_color(hex_str: str) -> Color:
    """Преобразует HEX-цвет в reportlab Color."""
    hex_str = str(hex_str or "#333333").lstrip("#")
    if len(hex_str) == 6:
        return HexColor(f"#{hex_str}")
    return HexColor("#333333")


def get_font_set(fonts: dict, is_rtl: bool) -> tuple[str, str, str]:
    """Возвращает (regular, bold, italic) с учетом RTL."""
    if is_rtl:
        regular = fonts.get("arabic_regular", fonts.get("sans_regular", fonts.get("serif_regular", "Helvetica")))
        bold = fonts.get("arabic_bold", fonts.get("sans_bold", fonts.get("serif_bold", "Helvetica-Bold")))
        italic = regular
        return regular, bold, italic

    regular = fonts.get("serif_regular", fonts.get("sans_regular", "Helvetica"))
    bold = fonts.get("serif_bold", fonts.get("sans_bold", "Helvetica-Bold"))
    italic = fonts.get("serif_italic", regular)
    return regular, bold, italic


def get_count_label(prayer_count: int, lang: str, is_rtl: bool) -> str:
    """Локализованный счётчик молитв для разделителя."""
    if is_rtl or lang == "fa":
        return f"{prayer_count} دعا"
    if lang == "az":
        return f"{prayer_count} dua"
    if prayer_count == 1:
        word = "молитва"
    elif prayer_count < 5:
        word = "молитвы"
    else:
        word = "молитв"
    return f"{prayer_count} {word}"


def draw_text_block(
        c: canvas.Canvas,
        text: str,
        x: float,
        y: float,
        max_width: float,
        font_name: str,
        font_size: float,
        color: Color,
        leading: float = None,
        alignment: str = "left",
        is_rtl: bool = False,
) -> float:
    """
    Рисует многострочный текст с переносом.
    Возвращает Y-координату после последней строки.
    """
    if not text:
        return y

    text = normalize_text(text)
    if not text:
        return y

    if leading is None:
        leading = font_size * 1.5

    align_map = {
        "left": TA_LEFT,
        "right": TA_RIGHT,
        "center": TA_CENTER,
        "justify": TA_JUSTIFY,
    }
    ta = align_map.get(alignment, TA_LEFT)
    if is_rtl:
        ta = TA_RIGHT

    style = ParagraphStyle(
        name="temp",
        fontName=font_name,
        fontSize=font_size,
        leading=leading,
        textColor=color,
        alignment=ta,
        wordWrap="CJK",
    )

    display_text = process_rtl(text) if is_rtl else text
    display_text = (
        display_text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
    )

    p = Paragraph(display_text, style)
    _w, h = p.wrap(max_width, 9999)

    if y - h < MARGIN:
        return y

    p.drawOn(c, x, y - h)
    return y - h


# ── Отрисовка страниц ────────────────────────────────────────────────
def draw_title_page(c: canvas.Canvas, title: str, subtitle: str, fonts: dict, is_rtl: bool):
    """Титульная страница."""
    color_dark = HexColor("#1B3A4B")
    color_accent = HexColor("#D4A373")

    c.setFillColor(HexColor("#f5f0e8"))
    c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)

    c.setStrokeColor(color_accent)
    c.setLineWidth(3)
    y_line = PAGE_H - 30 * mm
    c.line(MARGIN + 20 * mm, y_line, PAGE_W - MARGIN - 20 * mm, y_line)

    c.setFillColor(color_accent)
    for dx in [0, 3 * mm, -3 * mm]:
        c.circle(PAGE_W / 2 + dx, y_line, 1.5, fill=1, stroke=0)

    cx, cy = PAGE_W / 2, PAGE_H / 2 + 15 * mm
    c.setStrokeColor(color_accent)
    c.setLineWidth(2)
    cross_h, cross_w = 20 * mm, 12 * mm
    c.line(cx, cy - cross_h / 2, cx, cy + cross_h / 2)
    c.line(
        cx - cross_w / 2,
        cy + cross_h / 2 - cross_w / 2 - 2 * mm,
        cx + cross_w / 2,
        cy + cross_h / 2 - cross_w / 2 - 2 * mm,
        )

    _regular, font_title, _italic = get_font_set(fonts, is_rtl)
    font_sub = get_font_set(fonts, is_rtl)[0]

    title_y = PAGE_H / 2 - 10 * mm
    draw_text_block(
        c,
        title,
        MARGIN,
        title_y,
        CONTENT_W,
        font_title,
        22,
        color_dark,
        alignment="center",
        is_rtl=is_rtl,
    )

    draw_text_block(
        c,
        subtitle,
        MARGIN,
        title_y - 20 * mm,
        CONTENT_W,
        font_sub,
        11,
        HexColor("#6a5a4a"),
        alignment="center",
        is_rtl=is_rtl,
        )

    y_bot = 30 * mm
    c.setStrokeColor(color_accent)
    c.setLineWidth(1)
    c.line(MARGIN + 20 * mm, y_bot, PAGE_W - MARGIN - 20 * mm, y_bot)

    c.showPage()


def draw_toc_page(c: canvas.Canvas, sections: list, fonts: dict, is_rtl: bool):
    """Страница оглавления. Возвращает количество использованных страниц."""
    toc_pages = 0

    def start_toc_page():
        nonlocal toc_pages
        c.setFillColor(HexColor("#f5f0e8"))
        c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)
        toc_pages += 1

    start_toc_page()

    font_body, font_title, _font_italic = get_font_set(fonts, is_rtl)

    toc_title = "فهرست" if is_rtl else "Оглавление"
    c.setFont(font_title, 16)
    c.setFillColor(HexColor("#1B3A4B"))
    title_y = PAGE_H - MARGIN - 2 * mm
    c.drawCentredString(PAGE_W / 2, title_y, strip_emoji(toc_title))

    c.setStrokeColor(HexColor("#D4A373"))
    c.setLineWidth(1)
    line_y = title_y - 5 * mm
    c.line(MARGIN, line_y, PAGE_W - MARGIN, line_y)

    y = line_y - 8 * mm

    line_h = 6.5 * mm
    test_y = y
    toc_page_count_est = 1
    for _ in sections:
        test_y -= line_h
        if test_y < MARGIN + 8 * mm:
            toc_page_count_est += 1
            test_y = PAGE_H - MARGIN - 10 * mm

    page_num = 1 + toc_page_count_est + 1
    font_size = 10 if len(sections) > 22 else 11

    for sec in sections:
        if y < MARGIN + 8 * mm:
            c.showPage()
            start_toc_page()
            y = PAGE_H - MARGIN - 10 * mm

        title = normalize_text(sec.get("title", ""))
        prayer_count = len(sec.get("prayers", []))

        display = process_rtl(title) if is_rtl else title

        c.setFont(font_body, font_size)
        c.setFillColor(HexColor("#2c2419"))

        if is_rtl:
            c.drawRightString(PAGE_W - MARGIN, y, display)
            c.setFillColor(HexColor("#8a7a6a"))
            c.setFont(font_body, 8)
            c.drawString(MARGIN, y, str(page_num))
        else:
            c.drawString(MARGIN, y, display)
            c.setFillColor(HexColor("#8a7a6a"))
            c.setFont(font_body, 8)
            c.drawRightString(PAGE_W - MARGIN, y, str(page_num))

        c.setStrokeColor(HexColor("#d9d0c4"))
        c.setLineWidth(0.3)
        c.setDash(1, 2)
        text_w = c.stringWidth(display, font_body, font_size)
        num_w = c.stringWidth(str(page_num), font_body, 8)

        if is_rtl:
            c.line(
                MARGIN + num_w + 2 * mm,
                y + 2,
                PAGE_W - MARGIN - text_w - 2 * mm,
                y + 2,
                )
        else:
            c.line(
                MARGIN + text_w + 2 * mm,
                y + 2,
                PAGE_W - MARGIN - num_w - 2 * mm,
                y + 2,
                )
        c.setDash()

        page_num += 1 + prayer_count
        y -= line_h

    c.showPage()
    return toc_pages


def draw_section_divider(
        c: canvas.Canvas,
        section: dict,
        fonts: dict,
        is_rtl: bool,
        page_num: int,
        lang: str = "ru",
):
    """Страница-разделитель раздела."""
    color = hex_to_color(section.get("color", "#333333"))
    title = normalize_text(section.get("title", ""))
    prayer_count = len(section.get("prayers", []))

    c.setFillColor(HexColor("#f5f0e8"))
    c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)

    c.setStrokeColor(color)
    c.setLineWidth(3)
    c.line(0, PAGE_H - 3 * mm, PAGE_W, PAGE_H - 3 * mm)

    regular, bold, _italic = get_font_set(fonts, is_rtl)
    c.setFont(regular, 10)

    cx, cy = PAGE_W / 2, PAGE_H / 2 + 25 * mm
    c.setFillColor(color)
    c.setStrokeColor(color)
    c.setLineWidth(2)
    c.circle(cx, cy, 15 * mm, fill=0, stroke=1)
    c.circle(cx, cy, 2 * mm, fill=1, stroke=0)

    title_y = PAGE_H / 2 - 5 * mm
    draw_text_block(
        c,
        title,
        MARGIN + 5 * mm,
        title_y,
        CONTENT_W - 10 * mm,
        bold,
        20,
        color,
        alignment="center",
        is_rtl=is_rtl,
        )

    c.setStrokeColor(color)
    c.setLineWidth(1)
    sep_y = title_y - 18 * mm
    c.line(PAGE_W / 2 - 15 * mm, sep_y, PAGE_W / 2 + 15 * mm, sep_y)

    count_text = get_count_label(prayer_count, lang, is_rtl)
    draw_text_block(
        c,
        count_text,
        MARGIN,
        sep_y - 8 * mm,
        CONTENT_W,
        regular,
        11,
        HexColor("#8a7a6a"),
        alignment="center",
        is_rtl=is_rtl,
        )

    c.setStrokeColor(color)
    c.setLineWidth(1)
    c.line(0, 3 * mm, PAGE_W, 3 * mm)

    c.setFont(regular, 8)
    c.setFillColor(HexColor("#aaa"))
    c.drawCentredString(PAGE_W / 2, 8 * mm, str(page_num))

    c.showPage()


def draw_prayer_page(
        c: canvas.Canvas,
        section: dict,
        prayer: dict,
        fonts: dict,
        is_rtl: bool,
        page_num: int,
):
    """Страница одной молитвы."""
    color = hex_to_color(section.get("color", "#333333"))

    c.setFillColor(HexColor("#f5f0e8"))
    c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)

    c.setFillColor(color)
    c.rect(0, PAGE_H - 2.5 * mm, PAGE_W, 2.5 * mm, fill=1, stroke=0)

    font_regular, font_bold, font_italic = get_font_set(fonts, is_rtl)

    y = PAGE_H - MARGIN - 5 * mm

    section_label = normalize_text(section.get("title", ""))
    y = draw_text_block(
        c,
        section_label,
        MARGIN,
        y,
        CONTENT_W,
        font_regular,
        8,
        color,
        alignment="center" if not is_rtl else "right",
        is_rtl=is_rtl,
    )
    y -= 4 * mm

    subtitle = normalize_text(prayer.get("subtitle", ""))
    y = draw_text_block(
        c,
        subtitle,
        MARGIN,
        y,
        CONTENT_W,
        font_bold,
        16,
        HexColor("#2c2419"),
        leading=20,
        alignment="left" if not is_rtl else "right",
        is_rtl=is_rtl,
    )
    y -= 6 * mm

    c.setStrokeColor(color)
    c.setLineWidth(0.8)
    if is_rtl:
        c.line(PAGE_W - MARGIN - 30 * mm, y, PAGE_W - MARGIN, y)
    else:
        c.line(MARGIN, y, MARGIN + 30 * mm, y)
    y -= 6 * mm

    image_url = prayer.get("image", "")
    if image_url and str(image_url).strip():
        img_path = download_image(str(image_url).strip())
        if img_path:
            y = draw_image(c, img_path, MARGIN, y, CONTENT_W, 45 * mm)

    y -= 2 * mm

    text = normalize_text(prayer.get("text", ""))
    if text.strip():
        y = draw_text_block(
            c,
            text,
            MARGIN,
            y,
            CONTENT_W,
            font_regular,
            11,
            HexColor("#3a3027"),
            leading=16,
            alignment="justify" if not is_rtl else "right",
            is_rtl=is_rtl,
        )
        y -= 8 * mm
    else:
        y = draw_text_block(
            c,
            "...",
            MARGIN,
            y,
            CONTENT_W,
            font_italic,
            11,
            HexColor("#ccc"),
            alignment="center",
            is_rtl=is_rtl,
        )
        y -= 8 * mm

    refs = normalize_text(prayer.get("references", ""))
    if refs.strip():
        c.setStrokeColor(HexColor(section.get("color", "#333333") + "40"))
        c.setLineWidth(0.5)
        c.line(MARGIN, y, PAGE_W - MARGIN, y)
        y -= 5 * mm

        y = draw_text_block(
            c,
            refs,
            MARGIN,
            y,
            CONTENT_W,
            font_italic,
            9,
            HexColor("#8a7a6a"),
            leading=12,
            alignment="left" if not is_rtl else "right",
            is_rtl=is_rtl,
        )
        y -= 5 * mm

    comment = normalize_text(prayer.get("comment", ""))
    if comment.strip():
        comment_x = MARGIN + 3 * mm
        comment_w = CONTENT_W - 6 * mm

        style = ParagraphStyle(
            name="comment_measure",
            fontName=font_regular,
            fontSize=9,
            leading=12,
            textColor=HexColor("#6a5a4a"),
            alignment=TA_RIGHT if is_rtl else TA_LEFT,
        )
        display_comment = process_rtl(comment) if is_rtl else comment
        display_comment = (
            display_comment.replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
        )
        p = Paragraph(display_comment, style)
        _w, h = p.wrap(comment_w - 8 * mm, 9999)

        if y - h - 6 * mm > MARGIN:
            c.setFillColor(HexColor("#f5f0e8"))
            c.setStrokeColor(HexColor(section.get("color", "#333333") + "30"))
            c.setLineWidth(0.5)
            box_y = y - h - 6 * mm
            c.roundRect(comment_x, box_y, comment_w, h + 6 * mm, 3 * mm, fill=1, stroke=1)

            c.setFillColor(color)
            if is_rtl:
                c.rect(comment_x + comment_w - 1.5 * mm, box_y, 1.5 * mm, h + 6 * mm, fill=1, stroke=0)
            else:
                c.rect(comment_x, box_y, 1.5 * mm, h + 6 * mm, fill=1, stroke=0)

            p.drawOn(c, comment_x + 4 * mm, box_y + 3 * mm)
            y = box_y - 3 * mm

    c.setFont(font_regular, 8)
    c.setFillColor(HexColor("#aaa"))
    c.drawCentredString(PAGE_W / 2, 8 * mm, str(page_num))

    c.setStrokeColor(HexColor(section.get("color", "#333333") + "30"))
    c.setLineWidth(0.3)
    c.line(PAGE_W / 2 - 10 * mm, 13 * mm, PAGE_W / 2 + 10 * mm, 13 * mm)

    c.showPage()


# ── Главная функция ──────────────────────────────────────────────────
def generate_pdf(json_path: str, output_path: str = None, force_rtl: bool = False):
    """Генерирует PDF из JSON-файла молитвослова."""
    try:
        with open(json_path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except json.JSONDecodeError as e:
        print(f"❌ Ошибка JSON: {e}")
        print("   Проверьте экранирование обратных слэшей и кавычек в файле.")
        sys.exit(1)

    sections = data.get("sections", [])
    lang = data.get("language", "ru")
    direction = data.get("direction", "ltr")
    is_rtl = force_rtl or direction == "rtl" or lang in {"fa", "ar"}

    if not sections:
        print("❌ Нет разделов в JSON-файле!")
        sys.exit(1)

    if not output_path:
        stem = Path(json_path).stem
        output_path = f"{stem}.pdf"

    print("📖 Генерация PDF молитвослова")
    print(f"   Язык: {lang} ({'RTL' if is_rtl else 'LTR'})")
    print(f"   Разделов: {len(sections)}")
    total_prayers = sum(len(s.get("prayers", [])) for s in sections)
    print(f"   Молитв: {total_prayers}")
    print(f"   Выходной файл: {output_path}")
    print()

    script_dir = os.path.dirname(os.path.abspath(__file__))
    fonts = register_fonts(script_dir)

    if not fonts:
        print("❌ Не удалось зарегистрировать шрифты!")
        sys.exit(1)

    c = canvas.Canvas(output_path, pagesize=A5)
    c.setTitle("Молитвослов")
    c.setAuthor("Prayer Book Editor")

    page_num = 1

    title_text = "Молитвослов"
    subtitle_text = "Путь к Богу через молитву"

    if lang == "az":
        title_text = "Dua Kitabı"
        subtitle_text = "Dua vasitəsilə Allaha doğru yol"
    elif lang == "fa":
        title_text = "کتاب دعا"
        subtitle_text = "راه به سوی خدا از طریق دعا"
    elif lang == "ar":
        title_text = "كتاب الصلاة"
        subtitle_text = "الطريق إلى الله من خلال الصلاة"

    draw_title_page(c, title_text, subtitle_text, fonts, is_rtl)
    page_num += 1
    print("   ✓ Титульная страница")

    toc_pages = draw_toc_page(c, sections, fonts, is_rtl)
    page_num += toc_pages
    print(f"   ✓ Оглавление ({toc_pages} стр.)")

    for section in sections:
        draw_section_divider(c, section, fonts, is_rtl, page_num, lang)
        page_num += 1

        prayers = section.get("prayers", [])
        for prayer in prayers:
            draw_prayer_page(c, section, prayer, fonts, is_rtl, page_num)
            page_num += 1

        print(f"   ✓ {section.get('icon', '')} {section.get('title', '')} ({len(prayers)} молитв)")

    c.save()
    print()
    print(f"✅ PDF сгенерирован: {output_path}")
    print(f"   Всего страниц: {page_num - 1}")
    return output_path


# ── Буклет: 2 страницы A5 на листе A4 ───────────────────────────────
def make_booklet(input_pdf: str, output_pdf: str = None):
    """
    Размещает 2 страницы A5 рядом на листе A4 (альбомная ориентация).
    """
    try:
        from reportlab.lib.pagesizes import A4, landscape
        from pypdf import PdfReader, PdfWriter, PageObject, Transformation
    except ImportError:
        print("❌ Для буклета нужен pypdf: python3 -m pip install pypdf")
        return None

    input_pdf = str(Path(input_pdf).resolve())

    if not output_pdf:
        input_path = Path(input_pdf)
        output_pdf = str(input_path.with_name(f"{input_path.stem}-booklet.pdf"))

    try:
        reader = PdfReader(input_pdf)
    except Exception as e:
        print(f"❌ Не удалось открыть PDF для буклета: {e}")
        return None

    total = len(reader.pages)
    print(f"\n📐 Создание буклета A4 из {total} страниц A5...")

    A4_W, A4_H = landscape(A4)
    a5_w = A4_W / 2

    writer = PdfWriter()

    for i in range(0, total, 2):
        new_page = PageObject.create_blank_page(width=A4_W, height=A4_H)

        left_page = reader.pages[i]
        new_page.merge_transformed_page(left_page, Transformation().translate(0, 0))

        if i + 1 < total:
            right_page = reader.pages[i + 1]
            new_page.merge_transformed_page(right_page, Transformation().translate(a5_w, 0))

        writer.add_page(new_page)

    try:
        with open(output_pdf, "wb") as f:
            writer.write(f)
    except Exception as e:
        print(f"❌ Не удалось записать буклет: {e}")
        return None

    booklet_pages = (total + 1) // 2
    print(f"✅ Буклет сгенерирован: {output_pdf}")
    print(f"   {total} стр. A5 → {booklet_pages} листов A4")
    print("   Печатайте с двусторонней печатью, переворот по короткой стороне")
    return output_pdf


# ── CLI ──────────────────────────────────────────────────────────────
if __name__ == "__main__":
    parser = argparse.ArgumentParser(
        description="Генератор PDF молитвослова из JSON",
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog="""
Примеры:
  python3 generate_pdf.py prayer-book-ru.json
  python3 generate_pdf.py prayer-book-ru.json --booklet
  python3 generate_pdf.py prayer-book-fa.json --rtl
  python3 generate_pdf.py prayer-book-az.json --output dua-kitabi.pdf

Режимы:
  (по умолчанию)  A5 — компактный молитвослов
  --booklet       A4 — 2 страницы A5 на листе, для печати
        """,
    )
    parser.add_argument("json_file", help="Путь к JSON-файлу из редактора")
    parser.add_argument("--output", "-o", help="Путь к выходному PDF-файлу")
    parser.add_argument("--rtl", action="store_true", help="Форсировать RTL (для фарси/арабского)")
    parser.add_argument(
        "--booklet",
        action="store_true",
        help="Дополнительно создать буклет A4 (2×A5 на листе)",
    )

    args = parser.parse_args()

    if not os.path.exists(args.json_file):
        print(f"❌ Файл не найден: {args.json_file}")
        sys.exit(1)

    result_pdf = generate_pdf(args.json_file, args.output, args.rtl)

    if args.booklet and result_pdf:
        booklet_pdf = make_booklet(result_pdf)
        if booklet_pdf:
            print(f"📘 Готов буклет: {booklet_pdf}")