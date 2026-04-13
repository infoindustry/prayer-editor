import { useState, useCallback, useRef, useEffect } from "react";

// ── Data ──────────────────────────────────────────────────────────────
const INITIAL_SECTIONS = [
  {
    id: "search-god",
    icon: "🙏",
    title: "Молитвы поиска Бога",
    color: "#4A6741",
    prayers: [
      {
        id: "sg1",
        subtitle: "Если Ты есть — откройся мне",
        text: "",
        references: "Исход 33:13–18; Псалом 24:4–5",
        comment: "",
        image: ""
      },
      {
        id: "sg2",
        subtitle: "Покажи мне путь",
        text: "",
        references: "Псалом 26:8; Псалом 142:8–10",
        comment: "",
        image: ""
      },
      {
        id: "sg3",
        subtitle: "Научи меня понимать истину",
        text: "",
        references: "",
        comment: "",
        image: ""
      },
      {
        id: "sg4",
        subtitle: "Дай мне узнать Тебя",
        text: "",
        references: "Августин, Ансельм Кентерберийский",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "awareness",
    icon: "⚡",
    title: "Осознание Бога",
    color: "#5C4B8A",
    prayers: [
      {
        id: "aw1",
        subtitle: "Кто Ты, Господи?",
        text: "",
        references: "Псалом 8; Псалом 18",
        comment: "Встреча с величием Бога. Переход от поиска к осознанию.",
        image: ""
      },
      {
        id: "aw2",
        subtitle: "Я вижу Твоё величие",
        text: "",
        references: "Псалом 18:2–7; Псалом 33(34)",
        comment: "",
        image: ""
      },
      {
        id: "aw3",
        subtitle: "Ты свят — а кто я?",
        text: "",
        references: "Исаия 6:1–8; Откровение 4:8",
        comment: "Страх Божий — не ужас, а благоговение перед святостью.",
        image: ""
      }
    ]
  },
  {
    id: "repentance",
    icon: "💔",
    title: "Покаянные молитвы",
    color: "#8B4513",
    prayers: [
      {
        id: "rp1",
        subtitle: "Прости мои грехи",
        text: "",
        references: "Псалом 50(51); Луки 18:13",
        comment: "",
        image: ""
      },
      {
        id: "rp2",
        subtitle: "Очисти моё сердце",
        text: "",
        references: "Даниил 9:3–19",
        comment: "",
        image: ""
      },
      {
        id: "rp3",
        subtitle: "Измени меня",
        text: "",
        references: "Ефрем Сирин",
        comment: "",
        image: ""
      },
      {
        id: "rp4",
        subtitle: "Дай мне новую жизнь",
        text: "",
        references: "Псалом 37(38)",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "confession",
    icon: "📜",
    title: "Исповедальные молитвы",
    color: "#7B3F00",
    prayers: [
      {
        id: "cf1",
        subtitle: "Исповедание гордости",
        text: "",
        references: "Иакова 4:6; 1 Петра 5:5; Притчи 16:18",
        comment: "",
        image: ""
      },
      {
        id: "cf2",
        subtitle: "Исповедание страха",
        text: "",
        references: "2 Тимофею 1:7; Исаия 41:10",
        comment: "",
        image: ""
      },
      {
        id: "cf3",
        subtitle: "Исповедание нечистоты сердца",
        text: "",
        references: "Псалом 50(51):12; Матфея 5:8",
        comment: "",
        image: ""
      },
      {
        id: "cf4",
        subtitle: "Исповедание гнева и раздражения",
        text: "",
        references: "Ефесянам 4:26–27,31; Иакова 1:19–20",
        comment: "",
        image: ""
      },
      {
        id: "cf5",
        subtitle: "Исповедание непрощения",
        text: "",
        references: "Матфея 6:14–15; Матфея 18:21–22",
        comment: "",
        image: ""
      },
      {
        id: "cf6",
        subtitle: "Исповедание лжи и двойной жизни",
        text: "",
        references: "Ефесянам 4:25; Псалом 14(15):1–2; Притчи 12:22",
        comment: "",
        image: ""
      },
      {
        id: "cf7",
        subtitle: "Исповедание духовной лености",
        text: "",
        references: "Откровение 3:15–16; Евреям 6:11–12",
        comment: "",
        image: ""
      },
      {
        id: "cf8",
        subtitle: "Исповедание зависимости и порабощения грехом",
        text: "",
        references: "Римлянам 6:12–14; Римлянам 7:15–25; Галатам 5:1",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "mercy",
    icon: "🤲",
    title: "Молитвы о милости и принятии",
    color: "#6B5B95",
    prayers: [
      {
        id: "mc1",
        subtitle: "Помилуй меня",
        text: "",
        references: "Псалом 24:6–7; Псалом 129(130)",
        comment: "",
        image: ""
      },
      {
        id: "mc2",
        subtitle: "Не отвергни меня",
        text: "",
        references: "Луки 15:18–19",
        comment: "",
        image: ""
      },
      {
        id: "mc3",
        subtitle: "Будь ко мне благ",
        text: "",
        references: "Бытие 32:10",
        comment: "",
        image: ""
      },
      {
        id: "mc4",
        subtitle: "Прими меня",
        text: "",
        references: "Псалом 102(103); Бернар Клервоский",
        comment: "",
        image: ""
      },
      {
        id: "mc5",
        subtitle: "Освободи от обид",
        text: "",
        references: "Колоссянам 3:13; Матфея 6:14–15",
        comment: "Прощение — это путь к принятию и милости.",
        image: ""
      }
    ]
  },
  {
    id: "help",
    icon: "🛟",
    title: "Молитвы о помощи и нуждах",
    color: "#2E86AB",
    prayers: [
      {
        id: "hp1",
        subtitle: "Помоги мне в трудности",
        text: "",
        references: "Псалом 69(70); Псалом 85(86); Псалом 120(121):1–2",
        comment: "«Возвожу очи мои к горам… помощь моя от Господа» — универсальная молитва помощи.",
        image: ""
      },
      {
        id: "hp2",
        subtitle: "Не оставь меня",
        text: "",
        references: "2 Паралипоменон 20:5–12",
        comment: "",
        image: ""
      },
      {
        id: "hp3",
        subtitle: "Поддержи меня",
        text: "",
        references: "Бытие 32:9–12",
        comment: "",
        image: ""
      },
      {
        id: "hp4",
        subtitle: "Дай выход",
        text: "",
        references: "Мартин Лютер; Сперджен",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "protection",
    icon: "🛡",
    title: "Молитвы о защите и избавлении",
    color: "#556B2F",
    prayers: [
      {
        id: "pt1",
        subtitle: "Защити меня от зла",
        text: "",
        references: "Псалом 90(91)",
        comment: "",
        image: ""
      },
      {
        id: "pt2",
        subtitle: "Избавь от страха",
        text: "",
        references: "Псалом 26(27)",
        comment: "",
        image: ""
      },
      {
        id: "pt3",
        subtitle: "Сохрани мою жизнь",
        text: "",
        references: "Псалом 120(121); Псалом 17(18):2–4",
        comment: "",
        image: ""
      },
      {
        id: "pt4",
        subtitle: "Будь моим укрытием",
        text: "",
        references: "Щит святого Патрика; Лютер",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "guidance",
    icon: "🧭",
    title: "Молитвы о руководстве и мудрости",
    color: "#3D5A80",
    prayers: [
      {
        id: "gd1",
        subtitle: "Покажи, куда идти",
        text: "",
        references: "Бытие 24:12–14; Исход 33:13",
        comment: "",
        image: ""
      },
      {
        id: "gd2",
        subtitle: "Дай правильное решение",
        text: "",
        references: "3 Царств 3:7–9",
        comment: "",
        image: ""
      },
      {
        id: "gd3",
        subtitle: "Научи меня жить",
        text: "",
        references: "Псалом 24:4–5; Псалом 142:8–10",
        comment: "",
        image: ""
      },
      {
        id: "gd4",
        subtitle: "Веди меня",
        text: "",
        references: "Джон Генри Ньюмен — Lead, Kindly Light",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "healing",
    icon: "🌿",
    title: "Молитвы внутреннего исцеления",
    color: "#2D6A4F",
    prayers: [
      {
        id: "hl1",
        subtitle: "Исцели моё сердце",
        text: "",
        references: "Псалом 33(34):19; Псалом 146(147):3",
        comment: "",
        image: ""
      },
      {
        id: "hl2",
        subtitle: "Убери боль",
        text: "",
        references: "Псалом 41(42); Псалом 42(43)",
        comment: "",
        image: ""
      },
      {
        id: "hl3",
        subtitle: "Успокой мою тревогу",
        text: "",
        references: "Псалом 54(55):23; Филиппийцам 4:6–7; 1 Петра 5:7",
        comment: "",
        image: ""
      },
      {
        id: "hl4",
        subtitle: "Дай мир внутри",
        text: "",
        references: "Августин; Фома Кемпийский",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "thanks",
    icon: "🙌",
    title: "Молитвы благодарения",
    color: "#E07A5F",
    prayers: [
      {
        id: "th1",
        subtitle: "Благодарю за жизнь",
        text: "",
        references: "Псалом 102(103); Псалом 103(104)",
        comment: "",
        image: ""
      },
      {
        id: "th2",
        subtitle: "Благодарю за помощь",
        text: "",
        references: "Псалом 116(117)",
        comment: "",
        image: ""
      },
      {
        id: "th3",
        subtitle: "Благодарю за милость",
        text: "",
        references: "Луки 1:46–55",
        comment: "",
        image: ""
      },
      {
        id: "th4",
        subtitle: "Благодарю за услышанную молитву",
        text: "",
        references: "Матфея 11:25–26; Иоанн Златоуст",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "praise",
    icon: "🔥",
    title: "Молитвы прославления",
    color: "#D4A373",
    prayers: [
      {
        id: "pr1",
        subtitle: "Славлю Тебя за Твою святость",
        text: "",
        references: "Псалом 8; Псалом 18; Откровение 4:8–11",
        comment: "Якорь прославления: «Свят, свят, свят Господь Бог Вседержитель» (Откр 4:8)",
        image: ""
      },
      {
        id: "pr2",
        subtitle: "Превозношу Тебя за Твоё величие",
        text: "",
        references: "Псалом 28; Псалом 33; Псалом 94",
        comment: "",
        image: ""
      },
      {
        id: "pr3",
        subtitle: "Да будет имя Твоё благословенно",
        text: "",
        references: "Псалом 99; Псалом 102; Псалом 103",
        comment: "",
        image: ""
      },
      {
        id: "pr4",
        subtitle: "Ты достоин хвалы",
        text: "",
        references: "Псалом 144; Откровение 5:9–14; Луки 1:46–55",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "dedication",
    icon: "✨",
    title: "Молитвы посвящения и изменения жизни",
    color: "#9B2335",
    prayers: [
      {
        id: "dd1",
        subtitle: "Я отдаю Тебе свою жизнь",
        text: "",
        references: "Римлянам 12:1–2; Игнатий Лойола — Suscipe",
        comment: "",
        image: ""
      },
      {
        id: "dd2",
        subtitle: "Веди меня",
        text: "",
        references: "Псалом 142(143):10",
        comment: "",
        image: ""
      },
      {
        id: "dd3",
        subtitle: "Я хочу жить по Твоей воле",
        text: "",
        references: "Луки 22:42; Джон Уэсли — Заветная молитва",
        comment: "",
        image: ""
      },
      {
        id: "dd4",
        subtitle: "Сделай меня новым человеком",
        text: "",
        references: "Луки 23:46; Томас а Кемпийский",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "faith-confession",
    icon: "⛪",
    title: "Молитвы исповедания веры",
    color: "#1E3A5F",
    prayers: [
      {
        id: "fc1",
        subtitle: "Я верю, что Ты — Бог",
        text: "",
        references: "Евреям 11:6; Второзаконие 6:4",
        comment: "Первый шаг веры — признание Бога реальным.",
        image: ""
      },
      {
        id: "fc2",
        subtitle: "Я верю, что Иисус Христос — Спаситель",
        text: "",
        references: "Римлянам 10:9–10; Деяния 4:12; Иоанна 14:6",
        comment: "",
        image: ""
      },
      {
        id: "fc3",
        subtitle: "Я верю Твоему слову",
        text: "",
        references: "2 Тимофею 3:16–17; Псалом 118(119):105",
        comment: "",
        image: ""
      },
      {
        id: "fc4",
        subtitle: "Я доверяю Тебе свою жизнь",
        text: "",
        references: "Притчи 3:5–6; Псалом 36(37):5",
        comment: "Исповедание веры — не только слова, а передача контроля.",
        image: ""
      }
    ]
  },
  {
    id: "renounce-evil",
    icon: "⚔️",
    title: "Молитвы отречения от зла",
    color: "#2D3142",
    prayers: [
      {
        id: "re1",
        subtitle: "Я отрекаюсь от зла",
        text: "",
        references: "Иакова 4:7; 1 Петра 5:8–9; Ефесянам 6:11–13",
        comment: "Заветный язык: «отвергаешь ли злые силы этого мира?» (методистский крещальный завет)",
        image: ""
      },
      {
        id: "re2",
        subtitle: "Я отвергаю ложь и тьму",
        text: "",
        references: "Иоанна 8:32,44; Ефесянам 5:8–11; 1 Иоанна 1:5–7",
        comment: "",
        image: ""
      },
      {
        id: "re3",
        subtitle: "Я отрекаюсь от греха, который владел мною",
        text: "",
        references: "Римлянам 6:6–7,12–14; Галатам 5:1",
        comment: "",
        image: ""
      },
      {
        id: "re4",
        subtitle: "Я выбираю Христа",
        text: "",
        references: "Иисус Навин 24:15; Второзаконие 30:19",
        comment: "«Изберите ныне, кому служить… а я и дом мой будем служить Господу»",
        image: ""
      },
      {
        id: "re5",
        subtitle: "Господи, дай мне силу сопротивляться злу",
        text: "",
        references: "1 Коринфянам 10:13; 2 Фессалоникийцам 3:3; Иакова 4:7",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "holy-spirit",
    icon: "🕊️",
    title: "Молитва о крещении Духом Святым",
    color: "#4169E1",
    prayers: [
      {
        id: "hs1",
        subtitle: "Наполни меня Духом Святым",
        text: "",
        references: "Деяния 1:8; Деяния 2:1–4; Луки 11:13",
        comment: "Обещание Отца: «Примете силу, когда сойдёт на вас Дух Святой». Иисус учил просить Духа у Отца.",
        image: ""
      },
      {
        id: "hs2",
        subtitle: "Дай мне силу свидетельствовать",
        text: "",
        references: "Деяния 1:8; Деяния 4:31; Михей 3:8",
        comment: "Крещение Духом — не ритуал, а сила для жизни и свидетельства.",
        image: ""
      },
      {
        id: "hs3",
        subtitle: "Научи меня слышать Твой голос",
        text: "",
        references: "Иоанна 16:13; Римлянам 8:14; 1 Коринфянам 2:10–12",
        comment: "Дух наставляет на всякую истину и открывает глубины Божии.",
        image: ""
      },
      {
        id: "hs4",
        subtitle: "Произведи во мне Свой плод",
        text: "",
        references: "Галатам 5:22–23; Ефесянам 5:18–20",
        comment: "Плод Духа: любовь, радость, мир, долготерпение, благость, милосердие, вера, кротость, воздержание.",
        image: ""
      },
      {
        id: "hs5",
        subtitle: "Дух близости с Отцом",
        text: "",
        references: "Галатам 4:6; Римлянам 8:15–16",
        comment: "«Бог послал в сердца наши Духа Сына Своего, вопиющего: Авва, Отче». Дух — не только сила, но и отношения.",
        image: ""
      }
    ]
  },
  {
    id: "lords-prayer",
    icon: "✝️",
    title: "Молитва Господня",
    color: "#1B3A4B",
    prayers: [
      {
        id: "lp1",
        subtitle: "Отче наш",
        text: "",
        references: "Матфея 6:9–13; Луки 11:2–4",
        comment: "Образец строения молитвы и краткое богословие молитвы. Включает ВСЕ типы молитвы: поклонение («да святится имя Твоё»), просьбу («хлеб наш насущный»), прощение («прости нам»), защиту («избавь нас от лукавого»). Центр всей книги.",
        image: ""
      }
    ]
  },
  {
    id: "morning-evening",
    icon: "🌅",
    title: "Утренние и вечерние молитвы",
    color: "#E8985E",
    prayers: [
      {
        id: "me1",
        subtitle: "Утром — доверие и направление",
        text: "",
        references: "Псалом 3:6; Псалом 5:4; Псалом 62(63):2; Плач 3:22–23",
        comment: "",
        image: ""
      },
      {
        id: "me2",
        subtitle: "Вечером — благодарность и покаяние",
        text: "",
        references: "Псалом 4:9; Мартин Лютер — вечерняя молитва",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "litanies",
    icon: "🔔",
    title: "Краткие прошения и литании",
    color: "#8B6914",
    prayers: [
      {
        id: "lt1",
        subtitle: "Господи, помилуй",
        text: "",
        references: "Псалом 50(51):3; Луки 18:13",
        comment: "Древнейшая краткая молитва. Особенно удобна для новых верующих.",
        image: ""
      },
      {
        id: "lt2",
        subtitle: "Господи, очисти меня",
        text: "",
        references: "Псалом 50(51):9–12",
        comment: "",
        image: ""
      },
      {
        id: "lt3",
        subtitle: "Господи, направь меня",
        text: "",
        references: "Псалом 24(25):4–5",
        comment: "",
        image: ""
      },
      {
        id: "lt4",
        subtitle: "Господи, защити мой дом",
        text: "",
        references: "Псалом 126(127):1",
        comment: "",
        image: ""
      },
      {
        id: "lt5",
        subtitle: "Господи, дай мир моему сердцу",
        text: "",
        references: "Филиппийцам 4:7; Иоанна 14:27",
        comment: "",
        image: ""
      },
      {
        id: "lt6",
        subtitle: "Господи, услышь молитву мою",
        text: "",
        references: "Псалом 4:2; Псалом 141(142):2",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "sorrow",
    icon: "🌊",
    title: "Молитвы в скорби и испытаниях",
    color: "#4A4E69",
    prayers: [
      {
        id: "sr1",
        subtitle: "Когда больно",
        text: "",
        references: "Псалом 12(13); Псалом 21(22)",
        comment: "",
        image: ""
      },
      {
        id: "sr2",
        subtitle: "Когда потеря",
        text: "",
        references: "Псалом 87(88)",
        comment: "",
        image: ""
      },
      {
        id: "sr3",
        subtitle: "Когда нет сил",
        text: "",
        references: "Аввакум 3; Иов 42:1–6",
        comment: "",
        image: ""
      },
      {
        id: "sr4",
        subtitle: "Когда темно",
        text: "",
        references: "Августин; Сперджен",
        comment: "",
        image: ""
      },
      {
        id: "sr5",
        subtitle: "Когда я в глубине",
        text: "",
        references: "Псалом 129(130); Иона 2",
        comment: "Иона — не про обиды, а про глубину, отчаяние и возвращение к Богу.",
        image: ""
      }
    ]
  },
  {
    id: "intercession",
    icon: "❤️",
    title: "Ходатайственные молитвы",
    color: "#BC4749",
    prayers: [
      {
        id: "ic1",
        subtitle: "За других / за людей",
        text: "",
        references: "Бытие 18:23–33",
        comment: "Авраам ходатайствует за Содом — образец молитвы за людей.",
        image: ""
      },
      {
        id: "ic2",
        subtitle: "За церковь / верующих",
        text: "",
        references: "Ефесянам 3:14–21",
        comment: "",
        image: ""
      },
      {
        id: "ic3",
        subtitle: "За народ / общество",
        text: "",
        references: "Исход 32:11–14; Числа 14:13–19",
        comment: "Моисей ходатайствует за народ — молитва за общество.",
        image: ""
      },
      {
        id: "ic4",
        subtitle: "За дерзновение / служение",
        text: "",
        references: "Деяния 4:24–30",
        comment: "Молитва апостолов о дерзновении — образец для служителей.",
        image: ""
      },
      {
        id: "ic5",
        subtitle: "За страдающих",
        text: "",
        references: "Иоанн Златоуст; Василий Великий",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "family",
    icon: "🏠",
    title: "Молитвы о семье и близких",
    color: "#588157",
    prayers: [
      {
        id: "fm1",
        subtitle: "За детей",
        text: "",
        references: "1 Царств 1:10–11; Иов 1:5",
        comment: "",
        image: ""
      },
      {
        id: "fm2",
        subtitle: "За брак",
        text: "",
        references: "Псалом 127(128)",
        comment: "",
        image: ""
      },
      {
        id: "fm3",
        subtitle: "За родителей",
        text: "",
        references: "Числа 6:24–26",
        comment: "",
        image: ""
      },
      {
        id: "fm4",
        subtitle: "За дом",
        text: "",
        references: "3 Иоанна 1:2; Лютер — семейные молитвы",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "christocentric",
    icon: "☦️",
    title: "Христоцентричные молитвы",
    color: "#6A040F",
    prayers: [
      {
        id: "cc1",
        subtitle: "Обращение ко Христу",
        text: "",
        references: "Матфея 11:28–30; Иоанна 17",
        comment: "",
        image: ""
      },
      {
        id: "cc2",
        subtitle: "Вход в отношения со Христом",
        text: "",
        references: "Иоанна 1:12; Иоанна 3:16",
        comment: "Не только крест — но и принятие, усыновление, начало отношений.",
        image: ""
      },
      {
        id: "cc3",
        subtitle: "Благодарность за крест",
        text: "",
        references: "Луки 23:34; Филиппийцам 2:5–11",
        comment: "",
        image: ""
      },
      {
        id: "cc4",
        subtitle: "Следование за Ним",
        text: "",
        references: "Франциск Ассизский; Игнатий Лойола",
        comment: "",
        image: ""
      },
      {
        id: "cc5",
        subtitle: "Пребывай во мне, и я в Тебе",
        text: "",
        references: "Иоанна 15:4–5; Галатам 2:20",
        comment: "«Без Меня не можете делать ничего». Не только следование — но единство со Христом.",
        image: ""
      },
      {
        id: "cc6",
        subtitle: "Помяни меня, Господи",
        text: "",
        references: "Луки 23:42; Бернар Клервоский",
        comment: "",
        image: ""
      }
    ]
  },
  {
    id: "response",
    icon: "🚪",
    title: "Ответ Богу",
    color: "#2D3142",
    prayers: [
      {
        id: "rs1",
        subtitle: "Господи, я хочу идти за Тобой",
        text: "",
        references: "Луки 9:23; Иоанна 1:12",
        comment: "Это не эмоция — это вера, решение и начало пути. Молитвослов заканчивается не информацией, а выбором.",
        image: ""
      },
      {
        id: "rs2",
        subtitle: "Я принимаю Тебя в свою жизнь",
        text: "",
        references: "Иоанна 3:16; Римлянам 10:9–10",
        comment: "Вход в отношения с Богом — личное решение веры. Это начало новой жизни, а не конец книги.",
        image: ""
      },
      {
        id: "rs3",
        subtitle: "Аминь — да будет так",
        text: "",
        references: "Откровение 22:20–21",
        comment: "Финальное слово молитвослова — согласие с Богом.",
        image: ""
      },
      {
        id: "rs4",
        subtitle: "Жаждущий пусть приходит",
        text: "",
        references: "Откровение 22:17",
        comment: "Последнее приглашение Библии. Замок всей книги: двери открыты для каждого.",
        image: ""
      }
    ]
  }
];

const LANGUAGES = {
  ru: { name: "Русский", dir: "ltr", font: "'Cormorant Garamond', serif" },
  az: { name: "Azərbaycan", dir: "ltr", font: "'Cormorant Garamond', serif" },
  fa: { name: "فارسی", dir: "rtl", font: "'Vazirmatn', 'Cormorant Garamond', serif" }
};

// ── Styles ────────────────────────────────────────────────────────────
const styles = {
  app: {
    minHeight: "100vh",
    background: "linear-gradient(160deg, #f5f0e8 0%, #e8e0d0 50%, #f0ebe3 100%)",
    fontFamily: "'Cormorant Garamond', 'Georgia', serif",
    color: "#2c2419"
  },
  header: {
    background: "linear-gradient(135deg, #1B3A4B 0%, #2D4A5E 50%, #1B3A4B 100%)",
    color: "#f5f0e8",
    padding: "24px 32px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    borderBottom: "3px solid #D4A373",
    position: "sticky",
    top: 0,
    zIndex: 100
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 700,
    letterSpacing: "0.02em",
    display: "flex",
    alignItems: "center",
    gap: 12
  },
  headerControls: {
    display: "flex",
    gap: 8,
    alignItems: "center",
    flexWrap: "wrap"
  },
  langBtn: (active) => ({
    padding: "6px 16px",
    borderRadius: 6,
    border: active ? "2px solid #D4A373" : "1px solid rgba(255,255,255,0.3)",
    background: active ? "rgba(212,163,115,0.25)" : "transparent",
    color: "#f5f0e8",
    cursor: "pointer",
    fontSize: 14,
    fontFamily: "inherit",
    fontWeight: active ? 700 : 400,
    transition: "all 0.2s"
  }),
  translateBtn: {
    padding: "8px 20px",
    borderRadius: 6,
    border: "2px solid #D4A373",
    background: "linear-gradient(135deg, #D4A373 0%, #E8985E 100%)",
    color: "#1B3A4B",
    cursor: "pointer",
    fontSize: 14,
    fontFamily: "inherit",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    gap: 6
  },
  exportBtn: {
    padding: "8px 20px",
    borderRadius: 6,
    border: "2px solid #588157",
    background: "linear-gradient(135deg, #588157 0%, #6B9B5E 100%)",
    color: "#fff",
    cursor: "pointer",
    fontSize: 14,
    fontFamily: "inherit",
    fontWeight: 700,
    display: "flex",
    alignItems: "center",
    gap: 6
  },
  main: {
    display: "flex",
    height: "calc(100vh - 83px)"
  },
  sidebar: {
    width: 280,
    minWidth: 280,
    background: "linear-gradient(180deg, #1B3A4B 0%, #243B4A 100%)",
    color: "#f5f0e8",
    overflowY: "auto",
    borderRight: "2px solid #D4A373",
    paddingTop: 8,
    flexShrink: 0
  },
  sidebarItem: (active) => ({
    padding: "10px 16px",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 10,
    background: active ? "rgba(212,163,115,0.2)" : "transparent",
    borderLeft: active ? "3px solid #D4A373" : "3px solid transparent",
    transition: "all 0.15s",
    fontSize: 15,
    fontWeight: active ? 600 : 400,
    lineHeight: 1.3
  }),
  sidebarIcon: {
    fontSize: 18,
    width: 28,
    textAlign: "center",
    flexShrink: 0
  },
  sidebarLabel: {
    flex: 1,
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis"
  },
  sidebarBadge: {
    background: "rgba(212,163,115,0.3)",
    borderRadius: 10,
    padding: "2px 8px",
    fontSize: 11,
    fontWeight: 600,
    flexShrink: 0
  },
  content: {
    flex: 1,
    padding: "24px 32px",
    overflowY: "auto",
    maxHeight: "calc(100vh - 80px)"
  },
  sectionHeader: (color) => ({
    display: "flex",
    alignItems: "center",
    gap: 14,
    marginBottom: 24,
    paddingBottom: 16,
    borderBottom: `2px solid ${color}`
  }),
  sectionIcon: {
    fontSize: 36
  },
  sectionTitle: {
    fontSize: 28,
    fontWeight: 700,
    lineHeight: 1.2
  },
  sectionMeta: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 4
  },
  prayerCard: (color) => ({
    background: "#fff",
    borderRadius: 12,
    marginBottom: 20,
    border: `1px solid ${color}22`,
    boxShadow: "0 2px 12px rgba(0,0,0,0.06)",
    overflow: "hidden",
    transition: "box-shadow 0.2s"
  }),
  prayerCardHeader: (color) => ({
    padding: "14px 20px",
    background: `linear-gradient(135deg, ${color}18 0%, ${color}08 100%)`,
    borderBottom: `1px solid ${color}15`,
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12
  }),
  prayerSubtitle: {
    fontSize: 19,
    fontWeight: 600,
    flex: 1
  },
  prayerBody: {
    padding: 20,
    display: "flex",
    flexDirection: "column",
    gap: 14
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: 4
  },
  label: {
    fontSize: 12,
    fontWeight: 600,
    textTransform: "uppercase",
    letterSpacing: "0.08em",
    color: "#8a7a6a",
    display: "flex",
    alignItems: "center",
    gap: 6
  },
  textarea: {
    width: "100%",
    border: "1px solid #d9d0c4",
    borderRadius: 8,
    padding: "10px 14px",
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    fontSize: 16,
    lineHeight: 1.6,
    resize: "vertical",
    minHeight: 80,
    background: "#faf8f5",
    color: "#2c2419",
    outline: "none",
    transition: "border-color 0.2s",
    boxSizing: "border-box"
  },
  inputSmall: {
    width: "100%",
    border: "1px solid #d9d0c4",
    borderRadius: 8,
    padding: "8px 14px",
    fontFamily: "'Cormorant Garamond', Georgia, serif",
    fontSize: 14,
    background: "#faf8f5",
    color: "#2c2419",
    outline: "none",
    boxSizing: "border-box"
  },
  refTag: {
    display: "inline-block",
    background: "#f0ebe3",
    border: "1px solid #d9d0c4",
    borderRadius: 6,
    padding: "3px 10px",
    fontSize: 12,
    fontStyle: "italic",
    color: "#6a5a4a"
  },
  addBtn: (color) => ({
    padding: "10px 20px",
    borderRadius: 8,
    border: `1px dashed ${color}`,
    background: `${color}08`,
    color: color,
    cursor: "pointer",
    fontSize: 14,
    fontFamily: "inherit",
    fontWeight: 600,
    textAlign: "center",
    transition: "all 0.2s"
  }),
  deleteBtn: {
    padding: "4px 10px",
    borderRadius: 6,
    border: "1px solid #e0c0c0",
    background: "#fff5f5",
    color: "#c44",
    cursor: "pointer",
    fontSize: 12,
    fontFamily: "inherit"
  },
  statsBar: {
    padding: "8px 16px",
    background: "rgba(0,0,0,0.05)",
    borderTop: "1px solid rgba(0,0,0,0.08)",
    display: "flex",
    gap: 16,
    fontSize: 12,
    color: "#6a5a4a",
    justifyContent: "center",
    flexWrap: "wrap"
  },
  previewOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.7)",
    zIndex: 200,
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  previewModal: {
    background: "#fff",
    borderRadius: 16,
    maxWidth: 600,
    width: "90vw",
    maxHeight: "85vh",
    overflow: "auto",
    boxShadow: "0 24px 64px rgba(0,0,0,0.3)"
  },
  previewPage: (color, dir) => ({
    padding: 40,
    direction: dir,
    textAlign: dir === "rtl" ? "right" : "left",
    fontFamily: dir === "rtl" ? "'Vazirmatn', serif" : "'Cormorant Garamond', serif"
  }),
  previewClose: {
    position: "sticky",
    top: 0,
    textAlign: "right",
    padding: "12px 16px",
    background: "rgba(255,255,255,0.95)",
    zIndex: 10
  },
  modalOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.5)",
    zIndex: 200,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 20
  },
  modalBox: {
    background: "#fff",
    borderRadius: 16,
    maxWidth: 500,
    width: "100%",
    padding: 32,
    boxShadow: "0 24px 64px rgba(0,0,0,0.3)"
  },
  progressBar: (pct) => ({
    height: 4,
    borderRadius: 2,
    background: "#e0d8cc",
    overflow: "hidden",
    marginTop: 8
  }),
  progressFill: (pct, color) => ({
    height: "100%",
    width: `${pct}%`,
    background: color || "#D4A373",
    borderRadius: 2,
    transition: "width 0.4s"
  })
};

// ── Components ────────────────────────────────────────────────────────
function PrayerEditor({ prayer, sectionColor, onChange, onDelete, lang }) {
  const dir = LANGUAGES[lang]?.dir || "ltr";

  const handleChange = (field, value) => {
    onChange({ ...prayer, [field]: value });
  };

  return (
    <div style={styles.prayerCard(sectionColor)}>
      <div style={styles.prayerCardHeader(sectionColor)}>
        <div style={styles.prayerSubtitle}>{prayer.subtitle || "(без названия)"}</div>
        <button style={styles.deleteBtn} onClick={onDelete} title="Удалить молитву">✕</button>
      </div>
      <div style={styles.prayerBody}>
        <div style={styles.fieldGroup}>
          <label style={styles.label}>📌 Подзаголовок</label>
          <input
            style={{ ...styles.inputSmall, direction: dir }}
            value={prayer.subtitle}
            onChange={e => handleChange("subtitle", e.target.value)}
            placeholder="Название молитвы..."
          />
        </div>

        <div style={styles.fieldGroup}>
          <label style={styles.label}>📖 Текст молитвы</label>
          <textarea
            style={{ ...styles.textarea, direction: dir, minHeight: 120 }}
            value={prayer.text}
            onChange={e => handleChange("text", e.target.value)}
            placeholder="Введите текст молитвы..."
          />
        </div>

        <div style={styles.fieldGroup}>
          <label style={styles.label}>📜 Библейские ссылки / источники</label>
          <input
            style={styles.inputSmall}
            value={prayer.references}
            onChange={e => handleChange("references", e.target.value)}
            placeholder="Псалом 50; Луки 18:13..."
          />
          {prayer.references && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
              {prayer.references.split(";").map((ref, i) => (
                <span key={i} style={styles.refTag}>{ref.trim()}</span>
              ))}
            </div>
          )}
        </div>

        <div style={styles.fieldGroup}>
          <label style={styles.label}>💬 Комментарий</label>
          <textarea
            style={{ ...styles.textarea, minHeight: 50, direction: dir }}
            value={prayer.comment}
            onChange={e => handleChange("comment", e.target.value)}
            placeholder="Контекст, пояснение, богословский комментарий..."
          />
        </div>

        <div style={styles.fieldGroup}>
          <label style={styles.label}>🖼 URL изображения</label>
          <input
            style={styles.inputSmall}
            value={prayer.image}
            onChange={e => handleChange("image", e.target.value)}
            placeholder="https://..."
          />
        </div>
      </div>
    </div>
  );
}

function PagePreview({ section, prayer, lang, onClose }) {
  const dir = LANGUAGES[lang]?.dir || "ltr";
  const color = section.color;

  return (
    <div style={styles.previewOverlay} onClick={onClose}>
      <div style={styles.previewModal} onClick={e => e.stopPropagation()}>
        <div style={styles.previewClose}>
          <button
            onClick={onClose}
            style={{
              background: "none", border: "none", fontSize: 24,
              cursor: "pointer", color: "#999", fontFamily: "inherit"
            }}
          >✕</button>
        </div>
        <div style={styles.previewPage(color, dir)}>
          {/* Decorative top border */}
          <div style={{
            height: 4, background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
            marginBottom: 24, borderRadius: 2
          }} />

          {/* Section title */}
          <div style={{
            fontSize: 13, textTransform: "uppercase", letterSpacing: "0.15em",
            color: color, fontWeight: 600, marginBottom: 8
          }}>
            {section.icon} {section.title}
          </div>

          {/* Prayer title */}
          <h2 style={{
            fontSize: 26, fontWeight: 700, color: "#2c2419",
            margin: "0 0 20px", lineHeight: 1.3
          }}>
            {prayer.subtitle}
          </h2>

          {/* Image placeholder */}
          {prayer.image ? (
            <div style={{
              width: "100%", height: 180, borderRadius: 12,
              background: `url(${prayer.image}) center/cover`,
              marginBottom: 20, border: `1px solid ${color}22`
            }} />
          ) : (
            <div style={{
              width: "100%", height: 120, borderRadius: 12,
              background: `linear-gradient(135deg, ${color}15 0%, ${color}08 100%)`,
              marginBottom: 20, border: `1px dashed ${color}40`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 40, opacity: 0.3
            }}>
              {section.icon}
            </div>
          )}

          {/* Prayer text */}
          <div style={{
            fontSize: 18, lineHeight: 1.8, color: "#3a3027",
            marginBottom: 20, whiteSpace: "pre-wrap",
            fontStyle: prayer.text ? "normal" : "italic",
            opacity: prayer.text ? 1 : 0.4
          }}>
            {prayer.text || "(текст молитвы ещё не заполнен)"}
          </div>

          {/* References */}
          {prayer.references && (
            <div style={{
              fontSize: 13, color: "#8a7a6a", fontStyle: "italic",
              borderTop: `1px solid ${color}20`, paddingTop: 12,
              marginBottom: 12
            }}>
              📖 {prayer.references}
            </div>
          )}

          {/* Comment */}
          {prayer.comment && (
            <div style={{
              fontSize: 14, color: "#6a5a4a", background: "#faf8f5",
              borderRadius: 8, padding: "12px 16px",
              borderLeft: dir === "ltr" ? `3px solid ${color}` : "none",
              borderRight: dir === "rtl" ? `3px solid ${color}` : "none",
              lineHeight: 1.5
            }}>
              💬 {prayer.comment}
            </div>
          )}

          {/* Decorative bottom */}
          <div style={{
            textAlign: "center", marginTop: 32, fontSize: 20,
            color: color, opacity: 0.3
          }}>
            ✦ ✦ ✦
          </div>
        </div>
      </div>
    </div>
  );
}

function SettingsModal({ apiKey, setApiKey, apiModel, setApiModel, onSave, onClose }) {
  const [localKey, setLocalKey] = useState(apiKey);
  const [localModel, setLocalModel] = useState(apiModel);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave(localKey, localModel);
    setSaved(true);
    setTimeout(() => setSaved(false), 1500);
  };

  const models = [
    { value: "claude-sonnet-4-20250514", label: "Claude Sonnet 4 (рекомендуется)" },
    { value: "claude-opus-4-6", label: "Claude Opus 4.6 (точнее, дороже)" },
    { value: "claude-haiku-4-5-20251001", label: "Claude Haiku 4.5 (быстрее, дешевле)" },
  ];

  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={{ ...styles.modalBox, maxWidth: 520 }} onClick={e => e.stopPropagation()}>
        <h3 style={{ fontSize: 22, fontWeight: 700, marginTop: 0, marginBottom: 20 }}>
          ⚙️ Настройки
        </h3>

        {/* API Key */}
        <div style={{ marginBottom: 20 }}>
          <label style={{
            ...styles.label, fontSize: 13, marginBottom: 6, display: "block"
          }}>
            🔑 Anthropic API Key
          </label>
          <div style={{ display: "flex", gap: 8 }}>
            <input
              type={showKey ? "text" : "password"}
              value={localKey}
              onChange={e => setLocalKey(e.target.value)}
              placeholder="sk-ant-api03-..."
              style={{
                ...styles.inputSmall, flex: 1,
                fontFamily: "monospace", fontSize: 13,
                letterSpacing: showKey ? "normal" : "0.1em"
              }}
            />
            <button
              onClick={() => setShowKey(!showKey)}
              style={{
                padding: "6px 12px", borderRadius: 6,
                border: "1px solid #d9d0c4", background: "#faf8f5",
                cursor: "pointer", fontSize: 13, fontFamily: "inherit"
              }}
            >
              {showKey ? "🙈" : "👁"}
            </button>
          </div>
          <p style={{ fontSize: 11, color: "#999", marginTop: 6, lineHeight: 1.4 }}>
            Ключ хранится локально в браузере. Используется только для перевода.
            Получить ключ: <span style={{ color: "#4169E1" }}>console.anthropic.com</span>
          </p>
        </div>

        {/* Model selection */}
        <div style={{ marginBottom: 20 }}>
          <label style={{
            ...styles.label, fontSize: 13, marginBottom: 6, display: "block"
          }}>
            🤖 Модель для перевода
          </label>
          {models.map(m => (
            <label key={m.value} style={{
              display: "flex", alignItems: "center", gap: 8,
              padding: "8px 12px", borderRadius: 8, marginBottom: 4,
              background: localModel === m.value ? "#f0ebe3" : "transparent",
              border: localModel === m.value ? "1px solid #D4A373" : "1px solid transparent",
              cursor: "pointer", fontSize: 14, fontFamily: "inherit"
            }}>
              <input
                type="radio"
                name="model"
                value={m.value}
                checked={localModel === m.value}
                onChange={() => setLocalModel(m.value)}
                style={{ accentColor: "#D4A373" }}
              />
              {m.label}
            </label>
          ))}
        </div>

        {/* Info box */}
        <div style={{
          background: "#faf8f5", borderRadius: 8, padding: "12px 14px",
          fontSize: 12, color: "#8a7a6a", marginBottom: 20, lineHeight: 1.6,
          borderLeft: "3px solid #D4A373"
        }}>
          <b>Как работает перевод:</b><br/>
          • 1 раздел = 1 API-вызов (заголовок + все молитвы раздела)<br/>
          • ~19 вызовов последовательно с прогресс-баром<br/>
          • Библейские ссылки НЕ переводятся (остаются как есть)<br/>
          • RTL для фарси применяется автоматически
        </div>

        {/* Buttons */}
        <div style={{ display: "flex", gap: 8 }}>
          <button
            onClick={handleSave}
            style={{
              flex: 1, padding: "10px",
              borderRadius: 8, border: "none",
              background: saved ? "#588157" : "linear-gradient(135deg, #D4A373, #E8985E)",
              color: saved ? "#fff" : "#1B3A4B",
              cursor: "pointer", fontSize: 14,
              fontFamily: "inherit", fontWeight: 600,
              transition: "all 0.3s"
            }}
          >
            {saved ? "✓ Сохранено!" : "Сохранить"}
          </button>
          <button
            onClick={onClose}
            style={{
              padding: "10px 20px",
              borderRadius: 8, border: "1px solid #d9d0c4",
              background: "transparent",
              cursor: "pointer", fontSize: 14,
              fontFamily: "inherit", color: "#6a5a4a"
            }}
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
}

function TranslateModal({ onClose, onTranslate, translating, progress, hasApiKey }) {
  return (
    <div style={styles.modalOverlay} onClick={onClose}>
      <div style={styles.modalBox} onClick={e => e.stopPropagation()}>
        <h3 style={{ fontSize: 22, fontWeight: 700, marginTop: 0, marginBottom: 16 }}>
          🌍 Перевод молитвослова
        </h3>

        {translating ? (
          <div>
            <p style={{ fontSize: 15, color: "#6a5a4a" }}>{progress.message}</p>
            <div style={styles.progressBar()}>
              <div style={styles.progressFill(progress.pct, "#D4A373")} />
            </div>
            <p style={{ fontSize: 12, color: "#999", marginTop: 8 }}>
              {progress.pct}% • раздел {progress.current || "?"} из {progress.total || "?"}
            </p>
          </div>
        ) : (
          <div>
            {!hasApiKey && (
              <div style={{
                background: "#fff5f5", border: "1px solid #e0c0c0",
                borderRadius: 8, padding: "12px 14px",
                fontSize: 13, color: "#c44", marginBottom: 16, lineHeight: 1.5
              }}>
                ⚠️ API ключ не установлен. Откройте <b>⚙️ Настройки</b> и введите ключ Anthropic API для перевода.
              </div>
            )}

            <p style={{ fontSize: 15, color: "#6a5a4a", marginBottom: 16, lineHeight: 1.5 }}>
              ИИ переведёт все заголовки, подзаголовки, тексты молитв и комментарии.
              Для фарси автоматически применяется RTL и шрифт Vazirmatn.
            </p>

            <div style={{ display: "flex", gap: 12 }}>
              <button
                style={{
                  ...styles.translateBtn, flex: 1,
                  opacity: hasApiKey ? 1 : 0.4,
                  cursor: hasApiKey ? "pointer" : "not-allowed"
                }}
                onClick={() => hasApiKey && onTranslate("az")}
                disabled={!hasApiKey}
              >
                🇦🇿 Перевести на Azərbaycan
              </button>
              <button
                style={{
                  ...styles.translateBtn, flex: 1,
                  opacity: hasApiKey ? 1 : 0.4,
                  cursor: hasApiKey ? "pointer" : "not-allowed"
                }}
                onClick={() => hasApiKey && onTranslate("fa")}
                disabled={!hasApiKey}
              >
                🇮🇷 Перевести на فارسی
              </button>
            </div>
            <button
              onClick={onClose}
              style={{
                marginTop: 16, width: "100%", padding: "10px",
                border: "1px solid #d9d0c4", borderRadius: 8,
                background: "transparent", cursor: "pointer",
                fontFamily: "inherit", fontSize: 14, color: "#6a5a4a"
              }}
            >
              Отмена
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Book Preview (full page-by-page preview) ─────────────────────────
function BookPreview({ sections, lang, page, setPage, onClose }) {
  const dir = LANGUAGES[lang]?.dir || "ltr";
  const fontFamily = dir === "rtl" ? "'Vazirmatn', serif" : "'Cormorant Garamond', serif";

  // Build flat list of pages: divider + prayers for each section
  const pages = [];
  sections.forEach((sec) => {
    // Section divider page
    pages.push({ type: "divider", section: sec });
    // One page per prayer
    sec.prayers.forEach((prayer) => {
      pages.push({ type: "prayer", section: sec, prayer });
    });
  });

  const totalPages = pages.length;
  const current = pages[page] || pages[0];

  const pageStyle = {
    width: 480, height: 680,
    background: "#fff",
    borderRadius: 4,
    boxShadow: "0 8px 40px rgba(0,0,0,0.4)",
    overflow: "hidden",
    position: "relative",
    direction: dir,
    textAlign: dir === "rtl" ? "right" : "left",
    fontFamily
  };

  const renderDivider = (sec) => (
    <div style={{
      ...pageStyle,
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      background: `linear-gradient(160deg, ${sec.color}12 0%, #fff 40%, ${sec.color}08 100%)`
    }}>
      {/* Top ornament */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0, height: 6,
        background: `linear-gradient(90deg, transparent, ${sec.color}, transparent)`
      }} />

      <div style={{
        fontSize: 64, marginBottom: 20,
        filter: "drop-shadow(0 2px 8px rgba(0,0,0,0.1))"
      }}>
        {sec.icon}
      </div>

      <div style={{
        fontSize: 28, fontWeight: 700, color: sec.color,
        textAlign: "center", padding: "0 40px", lineHeight: 1.3
      }}>
        {sec.title}
      </div>

      <div style={{
        width: 60, height: 2, background: sec.color,
        margin: "20px 0", borderRadius: 1, opacity: 0.5
      }} />

      <div style={{
        fontSize: 14, color: "#8a7a6a",
        textAlign: "center"
      }}>
        {sec.prayers.length} {sec.prayers.length === 1 ? "молитва" : sec.prayers.length < 5 ? "молитвы" : "молитв"}
      </div>

      {/* Bottom ornament */}
      <div style={{
        position: "absolute", bottom: 0, left: 0, right: 0, height: 6,
        background: `linear-gradient(90deg, transparent, ${sec.color}40, transparent)`
      }} />
    </div>
  );

  const renderPrayer = (sec, prayer) => (
    <div style={pageStyle}>
      {/* Top color bar */}
      <div style={{
        height: 4,
        background: `linear-gradient(90deg, transparent, ${sec.color}, transparent)`
      }} />

      <div style={{ padding: "24px 32px", height: "calc(100% - 4px)", display: "flex", flexDirection: "column" }}>
        {/* Section label */}
        <div style={{
          fontSize: 11, textTransform: "uppercase", letterSpacing: "0.12em",
          color: sec.color, fontWeight: 600, marginBottom: 6
        }}>
          {sec.icon} {sec.title}
        </div>

        {/* Prayer title */}
        <h2 style={{
          fontSize: 22, fontWeight: 700, color: "#2c2419",
          margin: "0 0 16px", lineHeight: 1.3
        }}>
          {prayer.subtitle}
        </h2>

        {/* Image area */}
        {prayer.image ? (
          <div style={{
            width: "100%", height: 140, borderRadius: 8,
            background: `url(${prayer.image}) center/cover`,
            marginBottom: 16, border: `1px solid ${sec.color}22`
          }} />
        ) : (
          <div style={{
            width: "100%", height: 90, borderRadius: 8,
            background: `linear-gradient(135deg, ${sec.color}10 0%, ${sec.color}05 100%)`,
            marginBottom: 16, border: `1px dashed ${sec.color}30`,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 32, opacity: 0.2
          }}>
            {sec.icon}
          </div>
        )}

        {/* Prayer text */}
        <div style={{
          fontSize: 15, lineHeight: 1.75, color: "#3a3027",
          flex: 1, overflow: "hidden",
          whiteSpace: "pre-wrap",
          fontStyle: prayer.text ? "normal" : "italic",
          opacity: prayer.text ? 1 : 0.3
        }}>
          {prayer.text || "(текст ещё не заполнен)"}
        </div>

        {/* Bottom area: references + comment */}
        <div style={{ marginTop: "auto", paddingTop: 12 }}>
          {prayer.references && (
            <div style={{
              fontSize: 11, color: "#8a7a6a", fontStyle: "italic",
              borderTop: `1px solid ${sec.color}15`, paddingTop: 10,
              marginBottom: 8
            }}>
              📖 {prayer.references}
            </div>
          )}

          {prayer.comment && (
            <div style={{
              fontSize: 12, color: "#6a5a4a", background: "#faf8f5",
              borderRadius: 6, padding: "8px 12px",
              borderLeft: dir === "ltr" ? `3px solid ${sec.color}40` : "none",
              borderRight: dir === "rtl" ? `3px solid ${sec.color}40` : "none",
              lineHeight: 1.4
            }}>
              {prayer.comment}
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(20,15,10,0.85)",
      zIndex: 300, display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center"
    }}>
      {/* Top bar */}
      <div style={{
        position: "absolute", top: 0, left: 0, right: 0,
        padding: "12px 24px", display: "flex", alignItems: "center",
        justifyContent: "space-between", color: "#f5f0e8", zIndex: 10
      }}>
        <div style={{ fontSize: 14 }}>
          📖 Превью книги — страница {page + 1} из {totalPages}
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <span style={{ fontSize: 12, opacity: 0.6 }}>
            {current.type === "divider" ? `Разделитель: ${current.section.title}` : current.prayer?.subtitle}
          </span>
          <button
            onClick={onClose}
            style={{
              background: "rgba(255,255,255,0.15)", border: "none",
              color: "#f5f0e8", padding: "6px 14px", borderRadius: 6,
              cursor: "pointer", fontSize: 14, fontFamily: "inherit"
            }}
          >
            ✕ Закрыть
          </button>
        </div>
      </div>

      {/* Page display */}
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <button
          onClick={() => setPage(Math.max(0, page - 1))}
          disabled={page === 0}
          style={{
            width: 48, height: 48, borderRadius: "50%",
            background: page === 0 ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.15)",
            border: "none", color: page === 0 ? "rgba(255,255,255,0.2)" : "#f5f0e8",
            cursor: page === 0 ? "default" : "pointer",
            fontSize: 20, fontFamily: "inherit"
          }}
        >
          ‹
        </button>

        {current.type === "divider"
          ? renderDivider(current.section)
          : renderPrayer(current.section, current.prayer)
        }

        <button
          onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
          disabled={page >= totalPages - 1}
          style={{
            width: 48, height: 48, borderRadius: "50%",
            background: page >= totalPages - 1 ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.15)",
            border: "none",
            color: page >= totalPages - 1 ? "rgba(255,255,255,0.2)" : "#f5f0e8",
            cursor: page >= totalPages - 1 ? "default" : "pointer",
            fontSize: 20, fontFamily: "inherit"
          }}
        >
          ›
        </button>
      </div>

      {/* Bottom page navigation */}
      <div style={{
        position: "absolute", bottom: 16, left: 0, right: 0,
        display: "flex", justifyContent: "center", gap: 3, flexWrap: "wrap",
        padding: "0 40px"
      }}>
        {pages.map((p, i) => (
          <div
            key={i}
            onClick={() => setPage(i)}
            style={{
              width: p.type === "divider" ? 16 : 8,
              height: 8,
              borderRadius: p.type === "divider" ? 4 : "50%",
              background: i === page
                ? "#D4A373"
                : p.type === "divider"
                  ? `${p.section.color}80`
                  : "rgba(255,255,255,0.2)",
              cursor: "pointer",
              transition: "all 0.2s"
            }}
            title={p.type === "divider" ? p.section.title : p.prayer?.subtitle}
          />
        ))}
      </div>
    </div>
  );
}

// ── Main App ──────────────────────────────────────────────────────────
const STORAGE_KEY = "prayer-book-data";

export default function PrayerBookEditor() {
  const [sections, setSections] = useState(INITIAL_SECTIONS);
  const [activeSection, setActiveSection] = useState(INITIAL_SECTIONS[0].id);
  const [lang, setLang] = useState("ru");
  const [preview, setPreview] = useState(null);
  const [showTranslate, setShowTranslate] = useState(false);
  const [translating, setTranslating] = useState(false);
  const [translateProgress, setTranslateProgress] = useState({ message: "", pct: 0 });
  const [jsonExported, setJsonExported] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [showBookPreview, setShowBookPreview] = useState(false);
  const [bookPage, setBookPage] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState("");
  const [apiModel, setApiModel] = useState("claude-sonnet-4-20250514");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState(null);
  const contentRef = useRef(null);
  const fileInputRef = useRef(null);
  const saveTimeoutRef = useRef(null);

  // ── Load from storage on mount ──
  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get(STORAGE_KEY);
        if (result && result.value) {
          const parsed = JSON.parse(result.value);
          if (parsed.sections && Array.isArray(parsed.sections)) {
            setSections(parsed.sections);
          }
          if (parsed.lang) {
            setLang(parsed.lang);
          }
          if (parsed.activeSection) {
            setActiveSection(parsed.activeSection);
          }
        }
      } catch (e) {
        console.log("No saved data found, using defaults");
      }
      // Load settings separately
      try {
        const settingsResult = await window.storage.get("prayer-book-settings");
        if (settingsResult && settingsResult.value) {
          const s = JSON.parse(settingsResult.value);
          if (s.apiKey) setApiKey(s.apiKey);
          if (s.apiModel) setApiModel(s.apiModel);
        }
      } catch (e) {}
      setLoaded(true);
    })();
  }, []);

  // ── Autosave with debounce ──
  useEffect(() => {
    if (!loaded) return;

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    setSaveStatus("saving");

    saveTimeoutRef.current = setTimeout(async () => {
      try {
        const data = JSON.stringify({ sections, lang, activeSection });
        const result = await window.storage.set(STORAGE_KEY, data);
        if (result) {
          setSaveStatus("saved");
          setTimeout(() => setSaveStatus(""), 2000);
        } else {
          setSaveStatus("error");
        }
      } catch (e) {
        console.error("Save error:", e);
        setSaveStatus("error");
      }
    }, 800);

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [sections, lang, activeSection, loaded]);

  // ── Reset to defaults ──
  const resetData = async () => {
    if (!window.confirm("Сбросить все данные к начальным? Все введённые тексты будут потеряны!")) return;
    try {
      await window.storage.delete(STORAGE_KEY);
    } catch (e) {}
    setSections(INITIAL_SECTIONS);
    setLang("ru");
    setActiveSection(INITIAL_SECTIONS[0].id);
  };

  // ── Import JSON ──
  const importJSON = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (!data.sections || !Array.isArray(data.sections)) {
          alert("Неверный формат файла");
          return;
        }

        const mode = window.confirm(
          "Выберите режим импорта:\n\n" +
          "OK = СЛИЯНИЕ (дополнит существующие разделы, не перетирая пустые поля)\n\n" +
          "Отмена = ЗАМЕНА (полностью заменит все данные)"
        ) ? "merge" : "replace";

        if (mode === "replace") {
          setSections(data.sections);
          if (data.language) setLang(data.language);
          alert("Данные полностью заменены!");
        } else {
          // Merge logic
          setSections(prev => {
            const merged = prev.map(existingSec => {
              // Find matching section in import
              const importSec = data.sections.find(s => s.id === existingSec.id);
              if (!importSec) return existingSec;

              // Merge prayers
              const mergedPrayers = existingSec.prayers.map(existingPrayer => {
                const importPrayer = importSec.prayers.find(p => p.id === existingPrayer.id);
                if (!importPrayer) return existingPrayer;

                return {
                  ...existingPrayer,
                  // Only overwrite if import has non-empty value
                  subtitle: importPrayer.subtitle || existingPrayer.subtitle,
                  text: importPrayer.text || existingPrayer.text,
                  references: importPrayer.references || existingPrayer.references,
                  comment: importPrayer.comment || existingPrayer.comment,
                  image: importPrayer.image || existingPrayer.image,
                };
              });

              // Add new prayers from import that don't exist yet
              const existingIds = new Set(existingSec.prayers.map(p => p.id));
              const newPrayers = importSec.prayers.filter(p => !existingIds.has(p.id));

              return {
                ...existingSec,
                title: importSec.title || existingSec.title,
                prayers: [...mergedPrayers, ...newPrayers]
              };
            });

            // Add completely new sections from import
            const existingIds = new Set(prev.map(s => s.id));
            const newSections = data.sections.filter(s => !existingIds.has(s.id));

            return [...merged, ...newSections];
          });

          const importedCount = data.sections.reduce(
            (sum, s) => sum + s.prayers.filter(p => p.text?.trim()).length, 0
          );
          alert(`Слияние завершено! Импортировано текстов: ${importedCount}`);
        }
      } catch (err) {
        alert("Ошибка чтения файла: " + err.message);
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const currentSection = sections.find(s => s.id === activeSection);

  // ── Stats ──
  const totalPrayers = sections.reduce((s, sec) => s + sec.prayers.length, 0);
  const filledPrayers = sections.reduce(
    (s, sec) => s + sec.prayers.filter(p => p.text.trim().length > 0).length, 0
  );
  const fillPct = totalPrayers > 0 ? Math.round((filledPrayers / totalPrayers) * 100) : 0;

  // ── Search ──
  const doSearch = useCallback((query) => {
    setSearchQuery(query);
    if (!query || query.trim().length < 2) {
      setSearchResults(null);
      return;
    }
    const q = query.toLowerCase().trim();
    const results = [];
    sections.forEach((sec) => {
      sec.prayers.forEach((prayer, pi) => {
        const fields = [
          prayer.subtitle || "",
          prayer.text || "",
          prayer.references || "",
          prayer.comment || ""
        ];
        const matches = [];
        const fieldNames = ["подзаголовок", "текст", "ссылки", "комментарий"];
        fields.forEach((val, fi) => {
          if (val.toLowerCase().includes(q)) {
            // Find the snippet around the match
            const idx = val.toLowerCase().indexOf(q);
            const start = Math.max(0, idx - 30);
            const end = Math.min(val.length, idx + q.length + 30);
            let snippet = (start > 0 ? "..." : "") + val.slice(start, end) + (end < val.length ? "..." : "");
            matches.push({ field: fieldNames[fi], snippet });
          }
        });
        if (matches.length > 0) {
          results.push({
            sectionId: sec.id,
            sectionTitle: sec.title,
            sectionIcon: sec.icon,
            sectionColor: sec.color,
            prayerIdx: pi,
            prayerSubtitle: prayer.subtitle,
            matches
          });
        }
      });
    });
    setSearchResults(results);
  }, [sections]);

  // ── Handlers ──
  const updatePrayer = useCallback((sectionId, prayerIdx, updatedPrayer) => {
    setSections(prev => prev.map(sec =>
      sec.id === sectionId
        ? { ...sec, prayers: sec.prayers.map((p, i) => i === prayerIdx ? updatedPrayer : p) }
        : sec
    ));
  }, []);

  const deletePrayer = useCallback((sectionId, prayerIdx) => {
    if (!window.confirm("Удалить эту молитву?")) return;
    setSections(prev => prev.map(sec =>
      sec.id === sectionId
        ? { ...sec, prayers: sec.prayers.filter((_, i) => i !== prayerIdx) }
        : sec
    ));
  }, []);

  const addPrayer = useCallback((sectionId) => {
    setSections(prev => prev.map(sec =>
      sec.id === sectionId
        ? {
          ...sec,
          prayers: [...sec.prayers, {
            id: `new_${Date.now()}`,
            subtitle: "",
            text: "",
            references: "",
            comment: "",
            image: ""
          }]
        }
        : sec
    ));
  }, []);

  // ── Section management ──
  const updateSection = useCallback((sectionId, updates) => {
    setSections(prev => prev.map(sec =>
      sec.id === sectionId ? { ...sec, ...updates } : sec
    ));
  }, []);

  const deleteSection = useCallback((sectionId) => {
    const sec = sections.find(s => s.id === sectionId);
    const count = sec?.prayers?.length || 0;
    if (!window.confirm(`Удалить раздел «${sec?.title}» (${count} молитв)?\nЭто действие нельзя отменить.`)) return;
    setSections(prev => prev.filter(s => s.id !== sectionId));
    setActiveSection(prev => {
      const remaining = sections.filter(s => s.id !== sectionId);
      return remaining.length > 0 ? remaining[0].id : "";
    });
  }, [sections]);

  const addSection = useCallback(() => {
    const newId = `section_${Date.now()}`;
    const colors = ["#4A6741", "#8B4513", "#6B5B95", "#2E86AB", "#556B2F", "#3D5A80",
      "#2D6A4F", "#E07A5F", "#D4A373", "#9B2335", "#4169E1", "#1B3A4B",
      "#E8985E", "#4A4E69", "#BC4749", "#588157", "#6A040F", "#2D3142"];
    const color = colors[Math.floor(Math.random() * colors.length)];
    const newSection = {
      id: newId,
      icon: "📖",
      title: "Новый раздел",
      color,
      prayers: []
    };
    setSections(prev => [...prev, newSection]);
    setActiveSection(newId);
  }, []);

  const moveSectionUp = useCallback((sectionId) => {
    setSections(prev => {
      const idx = prev.findIndex(s => s.id === sectionId);
      if (idx <= 0) return prev;
      const arr = [...prev];
      [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
      return arr;
    });
  }, []);

  const moveSectionDown = useCallback((sectionId) => {
    setSections(prev => {
      const idx = prev.findIndex(s => s.id === sectionId);
      if (idx < 0 || idx >= prev.length - 1) return prev;
      const arr = [...prev];
      [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
      return arr;
    });
  }, []);

  // ── Save settings ──
  const saveSettings = async (key, model) => {
    setApiKey(key);
    setApiModel(model);
    try {
      await window.storage.set("prayer-book-settings", JSON.stringify({ apiKey: key, apiModel: model }));
    } catch (e) {
      console.error("Settings save error:", e);
    }
  };

  // ── Translation via Claude API ──
  const translateAll = async (targetLang) => {
    if (!apiKey) {
      alert("Сначала введите API ключ в настройках!");
      return;
    }

    setTranslating(true);
    setTranslateProgress({ message: "Подготовка к переводу...", pct: 0 });

    const langName = targetLang === "az" ? "Azerbaijani" : "Farsi (Persian)";
    const translated = JSON.parse(JSON.stringify(sections));

    for (let si = 0; si < translated.length; si++) {
      const sec = translated[si];
      const pct = Math.round(((si + 1) / translated.length) * 100);
      setTranslateProgress({
        message: `Перевожу: ${sec.title}...`,
        pct,
        current: si + 1,
        total: translated.length
      });

      const textsToTranslate = {
        title: sec.title,
        prayers: sec.prayers.map(p => ({
          subtitle: p.subtitle,
          text: p.text,
          comment: p.comment
        }))
      };

      try {
        const response = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-api-key": apiKey,
            "anthropic-version": "2023-06-01",
            "anthropic-dangerous-direct-browser-access": "true"
          },
          body: JSON.stringify({
            model: apiModel,
            max_tokens: 2048,
            messages: [{
              role: "user",
              content: `Translate the following JSON structure from Russian to ${langName}. 
This is for a Christian prayer book. Preserve the spiritual tone and meaning.
Keep empty strings as empty strings. Do NOT translate the "references" field.
Return ONLY valid JSON, no markdown, no backticks.

${JSON.stringify(textsToTranslate)}`
            }]
          })
        });

        if (!response.ok) {
          const errText = await response.text();
          console.error(`API error ${response.status} for section ${si}:`, errText);
          continue;
        }

        const data = await response.json();
        const resultText = data.content?.map(c => c.text || "").join("") || "";
        const clean = resultText.replace(/```json|```/g, "").trim();

        try {
          const parsed = JSON.parse(clean);
          sec.title = parsed.title || sec.title;
          if (parsed.prayers) {
            parsed.prayers.forEach((tp, pi) => {
              if (sec.prayers[pi]) {
                sec.prayers[pi].subtitle = tp.subtitle || sec.prayers[pi].subtitle;
                sec.prayers[pi].text = tp.text || sec.prayers[pi].text;
                sec.prayers[pi].comment = tp.comment || sec.prayers[pi].comment;
              }
            });
          }
        } catch (parseErr) {
          console.error("Parse error for section", si, parseErr);
        }
      } catch (fetchErr) {
        console.error("API error for section", si, fetchErr);
      }
    }

    setSections(translated);
    setLang(targetLang);
    setTranslating(false);
    setShowTranslate(false);
    setTranslateProgress({ message: "", pct: 0 });
  };

  // ── Export JSON ──
  const exportJSON = () => {
    const data = {
      language: lang,
      direction: LANGUAGES[lang].dir,
      sections,
      exportedAt: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prayer-book-${lang}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setJsonExported(true);
    setTimeout(() => setJsonExported(false), 2000);
  };

  const dir = LANGUAGES[lang]?.dir || "ltr";

  if (!loaded) {
    return (
      <div style={{
        ...styles.app, display: "flex", alignItems: "center", justifyContent: "center",
        height: "100vh", flexDirection: "column", gap: 16
      }}>
        <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&display=swap" rel="stylesheet" />
        <div style={{ fontSize: 48 }}>📿</div>
        <div style={{ fontSize: 20, fontFamily: "'Cormorant Garamond', serif", color: "#6a5a4a" }}>
          Загрузка молитвослова...
        </div>
      </div>
    );
  }

  return (
    <div style={styles.app}>
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=Vazirmatn:wght@400;600;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerTitle}>
          <span style={{ fontSize: 30 }}>📿</span>
          <div>
            <div>Редактор молитвослова</div>
            <div style={{ fontSize: 12, opacity: 0.7, fontWeight: 400 }}>
              {totalPrayers} молитв • {filledPrayers} заполнено • {fillPct}%
            </div>
          </div>
        </div>
        <div style={styles.headerControls}>
          {/* Save status */}
          <span style={{
            fontSize: 12, padding: "4px 10px", borderRadius: 6,
            background: saveStatus === "saved" ? "rgba(88,129,87,0.3)" :
                        saveStatus === "saving" ? "rgba(212,163,115,0.3)" :
                        saveStatus === "error" ? "rgba(188,71,73,0.3)" : "transparent",
            color: "#f5f0e8",
            transition: "all 0.3s",
            minWidth: saveStatus ? 80 : 0,
            textAlign: "center"
          }}>
            {saveStatus === "saved" ? "✓ Сохранено" :
             saveStatus === "saving" ? "💾 Сохраняю..." :
             saveStatus === "error" ? "⚠ Ошибка" : ""}
          </span>

          {Object.entries(LANGUAGES).map(([code, l]) => (
            <button
              key={code}
              style={styles.langBtn(lang === code)}
              onClick={() => setLang(code)}
            >
              {l.name}
            </button>
          ))}
          <button
            style={styles.translateBtn}
            onClick={() => setShowTranslate(true)}
          >
            🌍 Перевести
          </button>
          <button
            style={{
              ...styles.exportBtn,
              background: "linear-gradient(135deg, #9B2335 0%, #C44D5E 100%)",
              borderColor: "#9B2335"
            }}
            onClick={() => { setBookPage(0); setShowBookPreview(true); }}
          >
            📖 Превью книги
          </button>
          <button style={styles.exportBtn} onClick={exportJSON}>
            {jsonExported ? "✓ Скачано!" : "📥 Экспорт"}
          </button>
          <button
            style={{
              ...styles.exportBtn,
              background: "linear-gradient(135deg, #3D5A80 0%, #4A7DAA 100%)",
              borderColor: "#3D5A80"
            }}
            onClick={() => fileInputRef.current?.click()}
          >
            📂 Импорт
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            style={{ display: "none" }}
            onChange={importJSON}
          />
          <button
            style={{
              padding: "6px 14px", borderRadius: 6,
              border: apiKey ? "1px solid rgba(88,129,87,0.5)" : "1px solid rgba(188,71,73,0.5)",
              background: apiKey ? "rgba(88,129,87,0.15)" : "rgba(188,71,73,0.15)",
              color: "#f5f0e8",
              cursor: "pointer", fontSize: 12, fontFamily: "inherit"
            }}
            onClick={() => setShowSettings(true)}
            title={apiKey ? "API ключ установлен" : "API ключ не установлен"}
          >
            ⚙️ {apiKey ? "🟢" : "🔴"}
          </button>
          <button
            style={{
              padding: "6px 12px", borderRadius: 6,
              border: "1px solid rgba(255,255,255,0.2)",
              background: "transparent", color: "rgba(255,255,255,0.5)",
              cursor: "pointer", fontSize: 12, fontFamily: "inherit"
            }}
            onClick={resetData}
            title="Сбросить к начальным данным"
          >
            🔄
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 3, background: "#e0d8cc" }}>
        <div style={{
          height: "100%", width: `${fillPct}%`,
          background: "linear-gradient(90deg, #588157, #D4A373)",
          transition: "width 0.5s"
        }} />
      </div>

      {/* Main layout */}
      <div style={styles.main}>
        {/* Sidebar / TOC */}
        <div style={styles.sidebar}>
          <div style={{
            padding: "12px 16px 6px", fontSize: 11, textTransform: "uppercase",
            letterSpacing: "0.12em", color: "#D4A373", fontWeight: 600
          }}>
            Оглавление
          </div>

          {/* Search */}
          <div style={{ padding: "4px 12px 8px" }}>
            <input
              type="text"
              value={searchQuery}
              onChange={e => doSearch(e.target.value)}
              placeholder="🔍 Поиск по молитвам..."
              style={{
                width: "100%", padding: "7px 10px",
                borderRadius: 6, border: "1px solid rgba(255,255,255,0.15)",
                background: "rgba(255,255,255,0.08)",
                color: "#f5f0e8", fontSize: 13,
                fontFamily: "inherit", outline: "none",
                boxSizing: "border-box"
              }}
            />
          </div>

          {/* Search results */}
          {searchResults !== null && (
            <div style={{
              margin: "0 8px 8px", padding: "8px",
              background: "rgba(212,163,115,0.1)", borderRadius: 8,
              maxHeight: 300, overflowY: "auto"
            }}>
              {searchResults.length === 0 ? (
                <div style={{ fontSize: 12, color: "rgba(245,240,232,0.5)", textAlign: "center", padding: 8 }}>
                  Не найдено
                </div>
              ) : (
                <>
                  <div style={{ fontSize: 11, color: "#D4A373", fontWeight: 600, marginBottom: 6 }}>
                    Найдено: {searchResults.length}
                  </div>
                  {searchResults.map((r, i) => (
                    <div
                      key={i}
                      onClick={() => {
                        setActiveSection(r.sectionId);
                        setSearchQuery("");
                        setSearchResults(null);
                        contentRef.current?.scrollTo(0, 0);
                      }}
                      style={{
                        padding: "6px 8px", marginBottom: 4,
                        borderRadius: 6, cursor: "pointer",
                        background: "rgba(255,255,255,0.05)",
                        borderLeft: `3px solid ${r.sectionColor}`,
                        fontSize: 12, lineHeight: 1.4,
                        transition: "background 0.15s"
                      }}
                    >
                      <div style={{ fontWeight: 600, color: "#f5f0e8", marginBottom: 2 }}>
                        {r.sectionIcon} {r.prayerSubtitle}
                      </div>
                      {r.matches.map((m, mi) => (
                        <div key={mi} style={{ color: "rgba(245,240,232,0.6)", fontSize: 11 }}>
                          <span style={{ color: "#D4A373" }}>{m.field}:</span> {m.snippet}
                        </div>
                      ))}
                    </div>
                  ))}
                </>
              )}
            </div>
          )}

          {sections.map((sec) => {
            const filled = sec.prayers.filter(p => p.text.trim()).length;
            return (
              <div
                key={sec.id}
                style={styles.sidebarItem(activeSection === sec.id)}
                onClick={() => {
                  setActiveSection(sec.id);
                  contentRef.current?.scrollTo(0, 0);
                }}
              >
                <span style={styles.sidebarIcon}>{sec.icon}</span>
                <span style={styles.sidebarLabel}>{sec.title}</span>
                <span style={styles.sidebarBadge}>
                  {filled}/{sec.prayers.length}
                </span>
              </div>
            );
          })}

          {/* Add section button */}
          <div
            onClick={addSection}
            style={{
              margin: "8px 12px", padding: "10px",
              borderRadius: 8, border: "1px dashed rgba(212,163,115,0.4)",
              background: "rgba(212,163,115,0.05)",
              color: "#D4A373", cursor: "pointer",
              fontSize: 13, fontFamily: "inherit",
              textAlign: "center", fontWeight: 600,
              transition: "all 0.2s"
            }}
          >
            + Добавить раздел
          </div>

          {/* Path visualization */}
          <div style={{
            margin: "20px 16px", padding: "16px",
            background: "rgba(212,163,115,0.1)", borderRadius: 10,
            fontSize: 11, lineHeight: 1.8, color: "rgba(245,240,232,0.7)"
          }}>
            <div style={{ fontWeight: 600, color: "#D4A373", marginBottom: 6, fontSize: 12 }}>
              Путь человека к Богу:
            </div>
            {sections.map((s, i) => (
              <span key={s.id}>
                <span
                  style={{
                    cursor: "pointer",
                    color: activeSection === s.id ? "#D4A373" : "inherit",
                    fontWeight: activeSection === s.id ? 700 : 400
                  }}
                  onClick={() => setActiveSection(s.id)}
                >
                  {s.icon}
                </span>
                {i < sections.length - 1 && <span style={{ opacity: 0.3 }}> → </span>}
              </span>
            ))}
          </div>
        </div>

        {/* Content area */}
        <div style={styles.content} ref={contentRef} dir={dir}>
          {currentSection && (
            <>
              <div style={styles.sectionHeader(currentSection.color)}>
                {/* Editable icon */}
                <input
                  value={currentSection.icon}
                  onChange={e => updateSection(currentSection.id, { icon: e.target.value })}
                  style={{
                    fontSize: 36, width: 50, textAlign: "center",
                    border: "1px solid transparent", borderRadius: 8,
                    background: "transparent", cursor: "pointer",
                    outline: "none", padding: 0
                  }}
                  title="Нажмите, чтобы изменить иконку"
                />
                <div style={{ flex: 1 }}>
                  {/* Editable title */}
                  <input
                    value={currentSection.title}
                    onChange={e => updateSection(currentSection.id, { title: e.target.value })}
                    style={{
                      fontSize: 24, fontWeight: 700,
                      border: "none", borderBottom: "1px dashed transparent",
                      background: "transparent", color: "#2c2419",
                      fontFamily: "inherit", width: "100%",
                      outline: "none", padding: 0
                    }}
                    onFocus={e => e.target.style.borderBottomColor = currentSection.color}
                    onBlur={e => e.target.style.borderBottomColor = "transparent"}
                  />
                  <div style={styles.sectionMeta}>
                    {currentSection.prayers.length} молитв •{" "}
                    {currentSection.prayers.filter(p => p.text.trim()).length} заполнено
                    <span style={{ marginLeft: 12, fontSize: 11, color: "#aaa" }}>
                      id: {currentSection.id}
                    </span>
                  </div>
                </div>
                {/* Section controls */}
                <div style={{ display: "flex", gap: 4, flexShrink: 0 }}>
                  {/* Color picker */}
                  <input
                    type="color"
                    value={currentSection.color}
                    onChange={e => updateSection(currentSection.id, { color: e.target.value })}
                    title="Цвет раздела"
                    style={{
                      width: 28, height: 28, border: "none",
                      borderRadius: 6, cursor: "pointer",
                      background: "transparent", padding: 0
                    }}
                  />
                  <button
                    onClick={() => moveSectionUp(currentSection.id)}
                    title="Переместить вверх"
                    style={{
                      padding: "4px 8px", borderRadius: 6,
                      border: "1px solid #d9d0c4", background: "#faf8f5",
                      cursor: "pointer", fontSize: 12, fontFamily: "inherit",
                      color: "#6a5a4a"
                    }}
                  >↑</button>
                  <button
                    onClick={() => moveSectionDown(currentSection.id)}
                    title="Переместить вниз"
                    style={{
                      padding: "4px 8px", borderRadius: 6,
                      border: "1px solid #d9d0c4", background: "#faf8f5",
                      cursor: "pointer", fontSize: 12, fontFamily: "inherit",
                      color: "#6a5a4a"
                    }}
                  >↓</button>
                  <button
                    onClick={() => deleteSection(currentSection.id)}
                    title="Удалить раздел"
                    style={{
                      padding: "4px 8px", borderRadius: 6,
                      border: "1px solid #e0c0c0", background: "#fff5f5",
                      cursor: "pointer", fontSize: 12, fontFamily: "inherit",
                      color: "#c44"
                    }}
                  >🗑</button>
                </div>
              </div>

              {currentSection.prayers.map((prayer, pi) => (
                <div key={prayer.id} style={{ position: "relative" }}>
                  <PrayerEditor
                    prayer={prayer}
                    sectionColor={currentSection.color}
                    lang={lang}
                    onChange={(updated) => updatePrayer(currentSection.id, pi, updated)}
                    onDelete={() => deletePrayer(currentSection.id, pi)}
                  />
                  <button
                    style={{
                      position: "absolute", top: 14, right: 60,
                      background: "none", border: "1px solid #d9d0c4",
                      borderRadius: 6, padding: "4px 10px",
                      cursor: "pointer", fontSize: 12, fontFamily: "inherit",
                      color: "#6a5a4a"
                    }}
                    onClick={() => setPreview({
                      sectionIdx: sections.findIndex(s => s.id === currentSection.id),
                      prayerIdx: pi
                    })}
                    title="Предпросмотр страницы"
                  >
                    👁 Превью
                  </button>
                </div>
              ))}

              <button
                style={styles.addBtn(currentSection.color)}
                onClick={() => addPrayer(currentSection.id)}
              >
                + Добавить молитву
              </button>
            </>
          )}
        </div>
      </div>

      {/* Preview modal */}
      {preview !== null && sections[preview.sectionIdx] && (
        <PagePreview
          section={sections[preview.sectionIdx]}
          prayer={sections[preview.sectionIdx].prayers[preview.prayerIdx]}
          lang={lang}
          onClose={() => setPreview(null)}
        />
      )}

      {/* Translate modal */}
      {showTranslate && (
        <TranslateModal
          onClose={() => !translating && setShowTranslate(false)}
          onTranslate={translateAll}
          translating={translating}
          progress={translateProgress}
          hasApiKey={!!apiKey}
        />
      )}

      {/* Settings modal */}
      {showSettings && (
        <SettingsModal
          apiKey={apiKey}
          setApiKey={setApiKey}
          apiModel={apiModel}
          setApiModel={setApiModel}
          onSave={saveSettings}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Book preview modal */}
      {showBookPreview && (
        <BookPreview
          sections={sections}
          lang={lang}
          page={bookPage}
          setPage={setBookPage}
          onClose={() => setShowBookPreview(false)}
        />
      )}
    </div>
  );
}
