PRIORITY_HIGH = [
    "срочно", "важно", "дедлайн", "до пятницы", "сегодня",
    "asap", "urgent", "critical", "by friday",
]

CATEGORY_RULES = {
    "business": ["клиент", "презентация", "встреча", "договор", "отчёт", "отчет", "созвон"],
    "study": ["курс", "изучить", "экзамен", "лекция", "домашка", "учеб"],
    "dev": ["баг", "фича", "код", "релиз", "деплой", "api", "тест"],
    "personal": ["дом", "купить", "позвонить", "семья", "магазин"],
}


def analyze(text: str) -> dict:
    normalized = (text or "").lower()

    priority = "high" if any(k in normalized for k in PRIORITY_HIGH) else "medium"

    category = "general"
    for cat, keywords in CATEGORY_RULES.items():
        if any(k in normalized for k in keywords):
            category = cat
            break

    return {"priority": priority, "category": category}
