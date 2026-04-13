const fs = require("fs");
const path = require("path");

const INPUT_FILE = path.resolve(__dirname, "prayer-book-ru.json");
const OUTPUT_FILE = path.resolve(__dirname, "prayer-book-ru.merged.json");

const HEART_RENEWAL_SECTION = {
    id: "heart-renewal",
    icon: "🌿",
    title: "Молитвы об очищении и обновлении сердца",
    color: "#2D6A4F"
};

// Какие секции слить в одну
const MERGE_IDS = new Set([
    // названия, которые ты описал словами
    "forgiveness",
    "softening-heart",
    "generational-curses",
    "false-beliefs",
    "deliverance",
    "healing-memories",
    "father-relationship",
    "blessings-curses",
    "presence",
    "intimacy",
    "freedom-prayers",

    // реальные id, которые уже встречались в твоих json/jsx
    "healing",
    "holy-spirit",
    "relationship",
    "freedom",
    "renounce-evil"
]);

function uniqueById(prayers) {
    const seen = new Set();
    const result = [];

    for (const prayer of prayers) {
        if (!prayer || !prayer.id) {
            result.push(prayer);
            continue;
        }
        if (seen.has(prayer.id)) continue;
        seen.add(prayer.id);
        result.push(prayer);
    }

    return result;
}

function main() {
    if (!fs.existsSync(INPUT_FILE)) {
        throw new Error(`Файл не найден: ${INPUT_FILE}`);
    }

    const raw = fs.readFileSync(INPUT_FILE, "utf8");
    const data = JSON.parse(raw);

    if (!Array.isArray(data.sections)) {
        throw new Error("В JSON нет массива sections");
    }

    const mergedPrayers = [];
    const keptSections = [];
    const mergedFrom = [];

    for (const section of data.sections) {
        if (MERGE_IDS.has(section.id)) {
            mergedFrom.push(section.id);
            if (Array.isArray(section.prayers)) {
                mergedPrayers.push(...section.prayers);
            }
        } else {
            keptSections.push(section);
        }
    }

    const finalSections = [];
    let inserted = false;

    for (const section of keptSections) {
        finalSections.push(section);

        // вставляем новую объединенную категорию после mercy или repentance
        if (!inserted && (section.id === "mercy" || section.id === "repentance")) {
            if (mergedPrayers.length > 0) {
                finalSections.push({
                    ...HEART_RENEWAL_SECTION,
                    prayers: uniqueById(mergedPrayers)
                });
            }
            inserted = true;
        }
    }

    // если не вставили по месту — просто добавим в конец
    if (!inserted && mergedPrayers.length > 0) {
        finalSections.push({
            ...HEART_RENEWAL_SECTION,
            prayers: uniqueById(mergedPrayers)
        });
    }

    const result = {
        ...data,
        sections: finalSections,
        mergedAt: new Date().toISOString(),
        mergedInfo: {
            newSectionId: HEART_RENEWAL_SECTION.id,
            newSectionTitle: HEART_RENEWAL_SECTION.title,
            mergedFrom
        }
    };

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(result, null, 2), "utf8");
    console.log(`Готово: ${OUTPUT_FILE}`);
    console.log(`Объединены секции: ${mergedFrom.join(", ") || "ничего не найдено"}`);
}

main();