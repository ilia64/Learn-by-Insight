# Строки, столбцы и элементы матрицы

[Home](../../../../../README.md) / [AI Context](../../../../INDEX.md) / [AI на пальцах](../../README.md) / [Оглавление уроков](../README.md)

Пробный блок к [уроку 3](../embedding.md) · [English](#english)

Матрица — прямоугольная таблица чисел. В этой матрице две строки и три столбца. Укажи строку, чтобы выбрать целую тройку. Добавь номер столбца, чтобы выбрать одно число. Здесь считаем с единицы.

| ↓ Строка / Столбец → | 1 | 2 | 3 |
|---|---:|---:|---:|
| 1 | 12 | 45 | 30 |
| **2** | 60 | 18 | **24** |

**Открой любой один пример.** Во всех ищем вторую строку и третий столбец.

<details>
<summary>В быту · шкафчики</summary>

Перед тобой два ряда шкафчиков. На каждой дверце номер. В нижнем ряду третья дверца слева помечена числом 24. Номер на дверце и её место в ряду — разные вещи.

</details>

<details>
<summary>Медицина · лаборатория</summary>

В штативе два ряда пробирок. Числа в таблице — коды образцов. Проведи пальцем по второму ряду до третьей пробирки. На этикетке код 24.

</details>

<details>
<summary>Дизайн · палитра</summary>

Каждая строка задаёт цвет. Столбцы идут в порядке R, G, B. Второй цвет — RGB(60, 18, 24). Чтобы узнать интенсивность синего, прочитай третье число. Получится 24.

</details>

<details>
<summary>Программирование · C++</summary>

В C++ индексы начинаются с нуля. Для второй строки нужен индекс 1, для третьего столбца — 2.

```cpp
const int Grid[2][3] = {{12, 45, 30}, {60, 18, 24}};
const int Result = Grid[1][2]; // 24
```

</details>

<details>
<summary>Начальная школа · наклейки</summary>

Положи перед собой шесть карточек с числами, по три в ряд. Начни с 60. Передвинь палец вправо на две карточки. На какой наклеишь звёздочку? На 24.

</details>

<details>
<summary>С юмором · лимонадный детектив</summary>

Кто-то отклеил этикетки с лимонада и подписал крышки номерами вкусов. Твоя улика лежит в ящике во втором ряду, на третьем месте слева. На крышке 24. Что там за вкус, матрица предусмотрительно умалчивает.

</details>

**Что запомнить.** Вторая строка целиком — вектор [60, 18, 24]. На пересечении строки и столбца лежит одно число. В таблице embeddings ID выбирает целую строку.

**Проверь себя.** Какое число стоит в первой строке во втором столбце?

## English

**How do you find a number in a matrix?**

A matrix is a rectangular table of numbers. The table above has two rows and three columns. Pick a row to get three numbers. Pick a column within that row to get one number. We count from one here.

**Choose one example.** Find row two, column three.

- **Everyday life.** Look at the bottom row of lockers. The third door from the left is labelled 24.
- **Medicine.** In the second row of a test tube rack, the third tube bears sample code 24.
- **Design.** Each row is an RGB colour. The second colour is RGB(60, 18, 24). Its blue channel is the third number, 24.
- **Programming.** C++ counts from zero. In the shared code example, `Grid[1][2]` gives 24.
- **Primary school.** Start at 60 and move two cards to the right. Put a star on 24.
- **Just for fun.** The lemonade detective finds bottle 24 in the third slot of the second row. The matrix refuses to reveal the flavour.

**Remember.** The whole second row is a vector [60, 18, 24]. A row and column together identify one number. In an embedding table, a token ID selects a whole row.

**Try it.** Which number is in the first row and second column?

---

[↑ Оглавление уроков](../README.md)
