import { GameItem } from "../types";

// Offline Dictionary for fallback
// 这是一个本地的小型词库，用于自动匹配拼音
const OFFLINE_DICTIONARY: Record<string, string> = {
    "苹果": "píng guǒ", "香蕉": "xiāng jiāo", "朋友": "péng you", "快乐": "kuài lè",
    "学校": "xué xiào", "老师": "lǎo shī", "熊猫": "xióng māo", "太阳": "tài yáng",
    "月亮": "yuè liang", "星星": "xīng xing", "书": "shū", "水": "shuǐ",
    "火": "huǒ", "山": "shān", "人": "rén", "口": "kǒu", "大": "dà", "小": "xiǎo",
    "你好": "nǐ hǎo", "再见": "zài jiàn", "谢谢": "xiè xie", "花": "huā",
    "草": "cǎo", "树": "shù", "鸟": "niǎo", "鱼": "yú", "猫": "māo", "狗": "gǒu",
    "马": "mǎ", "牛": "niú", "羊": "yáng", "天": "tiān", "地": "dì"
};

// Define Tone Groups to ensure we only swap tones within the exact same vowel family
// This ensures "letters" do not change, only the tone mark.
const TONE_GROUPS = [
    ['a', 'ā', 'á', 'ǎ', 'à'],
    ['e', 'ē', 'é', 'ě', 'è'],
    ['i', 'ī', 'í', 'ǐ', 'ì'],
    ['o', 'ō', 'ó', 'ǒ', 'ò'],
    ['u', 'ū', 'ú', 'ǔ', 'ù'],
    ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ']
];

// Helper: Modify Tones strictly (e.g., píng -> pīng)
// Returns a string with ONE vowel's tone changed.
const modifyTone = (pinyin: string): string => {
    let chars = pinyin.split('');
    let potentialIndices: number[] = [];

    // 1. Find all characters that are vowels capable of having tones
    for (let i = 0; i < chars.length; i++) {
        const char = chars[i];
        if (TONE_GROUPS.some(group => group.includes(char))) {
            potentialIndices.push(i);
        }
    }

    if (potentialIndices.length === 0) return pinyin;

    // 2. Randomly select one vowel to change
    // (If a word has multiple vowels, we pick one to make the error subtle but distinct)
    const targetIndex = potentialIndices[Math.floor(Math.random() * potentialIndices.length)];
    const targetChar = chars[targetIndex];

    // 3. Find the group and swap to a different tone
    const group = TONE_GROUPS.find(g => g.includes(targetChar));
    if (group) {
        // Filter out the current char so we guarantee a change
        const options = group.filter(c => c !== targetChar);
        if (options.length > 0) {
            chars[targetIndex] = options[Math.floor(Math.random() * options.length)];
        }
    }

    return chars.join('');
};

export const generateGameContent = async (words: string[]): Promise<Omit<GameItem, 'x'|'y'|'vx'|'vy'|'radius'|'wobbleOffset'>[]> => {
    // Simulate a short loading delay for better UX
    await new Promise(resolve => setTimeout(resolve, 600));

    const items: any[] = [];
    
    words.forEach(wordRaw => {
        // Try to parse "Word Pinyin" or just "Word"
        let char = wordRaw;
        let pinyin = OFFLINE_DICTIONARY[wordRaw] || "???";

        // Check if user input format "Word Pinyin" (e.g. "你好 nǐ hǎo")
        const spaceMatch = wordRaw.match(/^([\u4e00-\u9fa5]+)\s+(.+)$/);
        if (spaceMatch) {
            char = spaceMatch[1];
            pinyin = spaceMatch[2];
        }

        // 1. Correct Item
        items.push({
            id: Math.random().toString(36).substr(2, 9),
            char: char,
            pinyin: pinyin,
            isCorrect: true
        });

        // Skip generation for unknown words without provided pinyin
        if (pinyin === "???") return;

        // 2. Distractor Type A: Wrong Tone (Variation 1)
        let distractorA = modifyTone(pinyin);
        if (distractorA !== pinyin) {
            items.push({
                id: Math.random().toString(36).substr(2, 9),
                char: char,
                pinyin: distractorA,
                isCorrect: false
            });
        }

        // 3. Distractor Type B: Wrong Tone (Variation 2)
        // Try to generate a different wrong tone if possible
        let distractorB = modifyTone(pinyin);
        // Ensure B is different from Correct and different from A
        let attempts = 0;
        while ((distractorB === pinyin || distractorB === distractorA) && attempts < 5) {
            distractorB = modifyTone(pinyin);
            attempts++;
        }

        if (distractorB !== pinyin && distractorB !== distractorA) {
             items.push({
                id: Math.random().toString(36).substr(2, 9),
                char: char,
                pinyin: distractorB,
                isCorrect: false
            });
        }
    });

    // Ensure we have enough items for a fun cloud
    let safetyLoop = 0;
    while (items.length < 12 && items.length > 0 && safetyLoop < 50) {
        const source = items[Math.floor(Math.random() * items.length)];
        // Create a clone with new ID
        items.push({ ...source, id: Math.random().toString(36).substr(2, 9) });
        safetyLoop++;
    }

    return items;
};
