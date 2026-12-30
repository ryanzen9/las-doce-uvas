"use client";

import { useEffect, useRef } from "react";
import { BellStickerArt } from "./Art";
import { FestiveButton } from "./FestiveButton";
import { GrapeMascot } from "./GrapeMascot";

const RULES_KEY = "ldu:rules-acknowledged";

const steps = [
  {
    state: "active",
    title: "许下新年心愿",
    text: (
      <>
        在钟声结束前吃完全部葡萄，
        <span className="wrap" />
        象征未来十二个月顺利、幸运。
      </>
    ),
  },
  { state: "alert", title: "一声钟响，一颗葡萄", text: "钟声响起后，每响一次吃一颗葡萄，共响 12 次。" },
  {
    state: "eaten",
    title: "集齐 12 颗，领喜报",
    text: (
      <>
        点「我吃完了！」，
        <span className="wrap" />
        看看你在全球好运榜排第几。
      </>
    ),
  },
] as const;

export function FirstVisitRules() {
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    try {
      if (localStorage.getItem(RULES_KEY) === "1") return;
    } catch {
      // 无法读取本地存储时仍展示规则。
    }
    element.showModal();
    element.scrollTop = 0;
    return () => element.close();
  }, []);

  function acknowledge() {
    try {
      localStorage.setItem(RULES_KEY, "1");
    } catch {
      // 浏览器禁用存储时仍可继续游戏。
    }
    dialog.current?.close();
  }

  return (
    <dialog
      ref={dialog}
      className="first-visit"
      aria-labelledby="rules-title"
      onCancel={(event) => event.preventDefault()}
    >
      <article>
        <header>
          <div className="bell">
            <BellStickerArt />
          </div>
          <div className="es">✦　西班牙跨年习俗　✦</div>
          <h2 id="rules-title">Las doce uvas de la suerte</h2>
          <p>
            跨年夜，准备好 12 颗葡萄，
            <span className="wrap" />
            跟着马德里太阳门广场的钟声，
            <br />
            一起迎接新年！
          </p>
        </header>
        <div className="steps">
          {steps.map(({ state, title, text }, index) => (
            <div className="step" key={state}>
              <div className="fruit">
                <GrapeMascot state={state} num={index + 1} />
              </div>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="cta">
          <FestiveButton label="我知道了 · ¡VAMOS!" onClick={acknowledge} />
        </div>
        <aside>建议使用小颗无籽青提，注意不要噎住哦！</aside>
      </article>
    </dialog>
  );
}
