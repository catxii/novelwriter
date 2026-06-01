from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "docs" / "homepage.png"
LOGO = ROOT / "icon" / "logo.png"

WIDTH = 1280
HEIGHT = 720


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    candidates = [
        Path("C:/Windows/Fonts/msyhbd.ttc") if bold else Path("C:/Windows/Fonts/msyh.ttc"),
        Path("C:/Windows/Fonts/simhei.ttf") if bold else Path("C:/Windows/Fonts/simsun.ttc"),
        Path("C:/Windows/Fonts/segoeuib.ttf") if bold else Path("C:/Windows/Fonts/segoeui.ttf"),
    ]
    for path in candidates:
        if path.exists():
            return ImageFont.truetype(str(path), size=size)
    return ImageFont.load_default()


def rounded_panel(draw: ImageDraw.ImageDraw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def main():
    image = Image.new("RGB", (WIDTH, HEIGHT), "#f5efe6")
    draw = ImageDraw.Draw(image)

    for offset, color in [(0, "#f5efe6"), (90, "#ead8c4"), (200, "#d6b894")]:
        draw.ellipse((720 - offset, -120 - offset, 1360 + offset, 480 + offset), fill=color)
    draw.rectangle((0, 0, WIDTH, HEIGHT), outline=None, fill=None)

    headline_font = load_font(42, bold=True)
    title_font = load_font(24, bold=True)
    body_font = load_font(20)
    small_font = load_font(16)

    rounded_panel(draw, (72, 72, 1208, 648), 36, "#fffaf4", outline="#e4d4c2", width=2)
    rounded_panel(draw, (104, 104, 564, 616), 28, "#151515")
    rounded_panel(draw, (588, 104, 1176, 616), 28, "#fffdf8")

    logo = Image.open(LOGO).convert("RGBA")
    logo.thumbnail((84, 84))
    image.paste(logo, (132, 136), logo)

    draw.text((224, 138), "超级兔子 AI 写作", font=title_font, fill="#fff6ea")
    draw.multiline_text((132, 212), "面向小说与剧情创作的\n桌面工作台", font=headline_font, fill="#fff6ea", spacing=6)
    draw.multiline_text(
        (132, 324),
        "整合项目管理、技能中心、本地模型接入与离线激活能力。\n适合持续写作、整理素材与打磨长篇内容。",
        font=body_font,
        fill="#dbcdbb",
        spacing=10,
    )

    pill_specs = [
        ("Electron 桌面端", 132),
        ("Ollama 本地模型", 330),
    ]
    for label, x in pill_specs:
        rounded_panel(draw, (x, 456, x + 170, 500), 22, "#221f1b", outline="#3c362f")
        draw.text((x + 18, 468), label, font=small_font, fill="#fff6ea")

    draw.text((604, 148), "开源软件简介", font=title_font, fill="#181512")
    features = [
        ("AI 写作辅助", "支持续写、改写、批量生成与会话重置。"),
        ("项目包管理", "维护项目索引，支持同步、导入、打开与删除。"),
        ("技能中心", "安装官方技能并管理自定义技能。"),
        ("本地运行", "通过 Ollama 接入本地模型，降低云端依赖。"),
    ]

    top = 192
    for name, desc in features:
        rounded_panel(draw, (620, top, 1144, top + 84), 20, "#f7efe4", outline="#ead8c3")
        draw.ellipse((624, top + 24, 648, top + 48), fill="#d74f34")
        draw.text((668, top + 16), name, font=title_font, fill="#241b15")
        draw.text((668, top + 48), desc, font=small_font, fill="#6d5a48")
        top += 98

    rounded_panel(draw, (620, 584, 1144, 632), 16, "#fff9f1", outline="#ead8c3")
    draw.multiline_text(
        (640, 596),
        "当前仓库包含 Electron 入口、桥接逻辑与发布产物。\n适合作为开源分发版本继续完善。",
        font=small_font,
        fill="#6d5a48",
        spacing=6,
    )

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    image.save(OUTPUT)
    print(f"saved {OUTPUT}")


if __name__ == "__main__":
    main()
