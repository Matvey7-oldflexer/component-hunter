"""Текстовые утилиты (без UI-зависимостей)."""

from __future__ import annotations


def parse_id_input(id_input: str) -> list[int]:
    """Преобразует строку вида '1,3-5,7' в список целых чисел [1,3,4,5,7].

    Args:
        id_input: Строка с ID (можно с пробелами, диапазонами через '-').

    Returns:
        Отсортированный список уникальных целых чисел.
    """
    ids = set()
    parts = id_input.replace(" ", "").split(",")
    for part in parts:
        if not part:
            continue
        if "-" in part:
            start, end = part.split("-")
            if start.isdigit() and end.isdigit():
                ids.update(range(int(start), int(end) + 1))
        elif part.isdigit():
            ids.add(int(part))
    return sorted(ids)
