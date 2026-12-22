# Технические опоры для редактора

[Home](../../../../README.md) / [AI Context](../../../INDEX.md) / [AI на пальцах](../README.md) / [Оглавление уроков](../lessons/README.md)

## Реальный пример

У Qwen2.5-7B-Instruct 7,61 млрд параметров, 28 блоков и ширина 3 584. Таблица входа содержит 152 064 × 3 584 = 544 997 376 чисел. Для Attention заданы 28 голов Query и 4 головы Key/Value. На одну голову Query приходится 3 584 / 28 = 128 координат. В MLP две ветви из 3 584 в 18 944, поэлементное сочетание, затем переход к 3 584. В gate, up и down нет Bias. В Q, K, V есть Bias. При других моделях проверять конфигурацию заново.

- [Конфигурация Qwen](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct/blob/main/config.json)
- [Карточка модели](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct)
- [Реализация Qwen2 в Transformers](https://github.com/huggingface/transformers/blob/main/src/transformers/models/qwen2/modeling_qwen2.py)
- [Варианты GGUF и размеры частей файлов](https://huggingface.co/Qwen/Qwen2.5-7B-Instruct-GGUF/tree/main)

## Где важно обозначить упрощение

- Число 3 584 относится к ширине данной модели. Не переносить его на все нейроны. Параметры применяются многократно к позициям. Промежуточная ширина 18 944 не даёт полного числа нейронов модели.
- В учебном Attention смешиваются Value одной головы. Для обычного масштабированного скалярного внимания оценки получают через QKᵀ / √d с учётом маски. Затем Softmax по доступным ключам и умножение на V. Результат одной головы отличается от выхода всего блока. Долю внимания нельзя автоматически считать объяснением всего решения модели.
- При генерации стандартный первый проход по промпту даёт оценки первого продолжения. Далее кеш позволяет переиспользовать K и V. Оценка размера параметров не покрывает все рабочие буферы.
- [Attention Is All You Need, раздел 3.2](https://arxiv.org/abs/1706.03762) · [Кеш](https://huggingface.co/docs/transformers/en/cache_explanation) · [Подсчёт токенов](https://help.openai.com/en/articles/4936856-understanding-and-counting-tokens)
- [Длинные чаты Codex](https://learn.chatgpt.com/guides/best-practices) · [Временное кеширование промпта в API](https://developers.openai.com/api/docs/guides/prompt-caching)
