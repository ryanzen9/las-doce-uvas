const ADJECTIVES = [
  "微醺的",
  "幸运的",
  "贪吃的",
  "闪亮的",
  "元气的",
  "跨年的",
  "敲钟的",
  "晚风里的",
  "金灿灿的",
  "好胃口的",
  "被好运砸中的",
] as const;

const NOUNS = [
  "青提侠",
  "小葡萄",
  "太阳门钟手",
  "香槟星人",
  "十二响锦鲤",
  "午夜吃豆人",
  "跨年幸运星",
  "葡萄国王",
  "彩带收藏家",
  "新年锦鲤",
  "波普青提",
] as const;

/** 随机分配一个趣味西语/中文跨年幸运昵称。 */
export function createLuckyNickname(): string {
  const random = new Uint32Array(2);
  crypto.getRandomValues(random);
  const adjective = ADJECTIVES[random[0] % ADJECTIVES.length];
  const noun = NOUNS[random[1] % NOUNS.length];
  return `${adjective}${noun}`;
}
