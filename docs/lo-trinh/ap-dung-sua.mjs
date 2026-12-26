// Áp dụng các sửa đổi trong sua-noi-dung.json vào mã nguồn.
//   node docs/lo-trinh/ap-dung-sua.mjs          → chỉ kiểm tra, không ghi gì
//   node docs/lo-trinh/ap-dung-sua.mjs --write  → ghi vào src/ và public/data/vocab.json
// Chạy một lần, trên bản chưa sửa. Chạy lại sẽ báo “KHÔNG THẤY” vì chữ cũ không còn.
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";

const args = process.argv.slice(2);
const write = args.includes("--write");
const root = args.find((a) => !a.startsWith("--")) ?? process.cwd();
const data = JSON.parse(readFileSync(new URL("./sua-noi-dung.json", import.meta.url), "utf8"));

const files = new Map();
const load = (file) => {
  if (!files.has(file)) files.set(file, readFileSync(path.join(root, file), "utf8"));
  return files.get(file);
};

/** Đoạn mã của một bài (hoặc phần đầu lộ trình khi bai = "track"). */
function scope(text, bai) {
  if (!bai) return [0, text.length];
  if (bai === "track") return [0, text.indexOf("units: [")];
  const at = new RegExp(`"?id"?: "${bai}"`).exec(text);
  if (!at) return null;
  const from = at.index + 10;
  const next = /"?id"?: "[a-z][a-z0-9-]*"/.exec(text.slice(from));
  return [at.index, next ? from + next.index : text.length];
}

const errors = [];
let textDone = 0;
for (const s of data.vanBan) {
  const text = load(s.file);
  const range = scope(text, s.bai);
  const block = range && text.slice(...range);
  // “cau” là câu tiếng Anh đứng trước chỗ cần sửa, để không sửa nhầm câu khác.
  const from = !block
    ? -1
    : s.cau
      ? Math.max(
          ...[`en: "${s.cau}`, `"q": "${s.cau}`, `q: "${s.cau}`].map((x) => block.indexOf(x)),
        )
      : 0;
  const at = from < 0 ? -1 : block.indexOf(s.hienTai, from);
  if (at < 0) {
    errors.push(`KHÔNG THẤY #${s.so} ${s.file} ${s.bai ?? ""} ${s.truong}`);
    continue;
  }
  const pos = range[0] + at;
  files.set(s.file, text.slice(0, pos) + s.thayBang + text.slice(pos + s.hienTai.length));
  textDone++;
}

// Phiên âm: chỉ đổi trọn từ nằm giữa hai dấu / /, trong các file giáo trình.
let ipaDone = 0;
for (const file of [...files.keys()].filter((f) => f.includes("curriculum/"))) {
  const next = files
    .get(file)
    .split("\n")
    .map((line) =>
      line.replace(/\/([^/"]+)\//g, (_, ipa) => {
        const words = ipa.split(" ").map((w) => {
          if (!Object.hasOwn(data.phienAm, w)) return w;
          ipaDone++;
          return data.phienAm[w];
        });
        return `/${words.join(" ")}/`;
      }),
    )
    .join("\n");
  files.set(file, next);
}

const vocabFile = "public/data/vocab.json";
const vocab = JSON.parse(readFileSync(path.join(root, vocabFile), "utf8"));
let vocabDone = 0;
for (const s of data.tuVung) {
  const word = vocab.words.find((w) => w.id === s.tu);
  if (word?.[s.truong] !== s.hienTai) {
    errors.push(`KHÔNG THẤY ${s.so} ${s.tu}.${s.truong}`);
    continue;
  }
  word[s.truong] = s.thayBang;
  vocabDone++;
}

console.log(
  `Câu chữ ${textDone}/${data.vanBan.length} · phiên âm ${ipaDone} từ · từ vựng ${vocabDone}/${data.tuVung.length}`,
);
if (errors.length) {
  console.error(errors.join("\n"));
  console.error("Có lỗi nên không ghi gì.");
  process.exit(1);
}
if (write) {
  for (const [file, text] of files) writeFileSync(path.join(root, file), text);
  writeFileSync(path.join(root, vocabFile), JSON.stringify(vocab));
  console.log("Đã ghi.");
} else {
  console.log("Chỉ kiểm tra, chưa ghi gì. Thêm --write để ghi.");
}
