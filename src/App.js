import React, { useState, useEffect, useRef } from "react";

// This single-file React component includes its own CSS injected into <head> so
// you can copy-paste this into src/App.jsx of a Create React App project and it
// will work immediately.

export default function App() {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState("");
  const buttons = [
    "C", "DEL", "(", ")",
    "7", "8", "9", "/",
    "4", "5", "6", "*",
    "1", "2", "3", "-",
    "0", ".", "=", "+"
  ];

  const displayRef = useRef(null);

  // Insert CSS into document head (so file remains single-file but still uses CSS)
  useEffect(() => {
    const css = `
    :root{
      --bg:#0f172a; --panel:#0b1220; --accent:#06b6d4; --muted:#94a3b8; --button:#1e293b;
    }
    *{box-sizing:border-box}
    body,html,#root{height:100%}
    .calc-wrap{
      min-height:100vh; display:flex; align-items:center; justify-content:center; background:linear-gradient(180deg,var(--bg),#020617 120%);
      font-family:Inter,ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,'Helvetica Neue',Arial;
      padding:24px;
    }
    .calculator{
      width:360px; background:linear-gradient(180deg,var(--panel),#071022); border-radius:14px; padding:20px; box-shadow:0 10px 30px rgba(2,6,23,0.7);
    }
    .display{
      background:rgba(255,255,255,0.02); border-radius:10px; padding:16px; color:white; min-height:68px; display:flex; flex-direction:column; justify-content:center; margin-bottom:14px;
    }
    .expr{ color:var(--muted); font-size:18px; word-break:break-all }
    .res{ color:white; font-size:28px; font-weight:600; text-align:right }
    .pad{ display:grid; grid-template-columns:repeat(4,1fr); gap:10px }
    .btn{
      background:var(--button); border-radius:10px; padding:16px; text-align:center; font-weight:600; cursor:pointer; user-select:none; box-shadow:0 6px 12px rgba(2,6,23,0.6);
    }
    .btn:active{ transform:translateY(1px) }
    .btn.op{ background:linear-gradient(180deg,#0b3942,#08323a); color:white }
    .btn.eq{ background:linear-gradient(180deg,var(--accent),#028cae); color:#031418 }
    .btn.clear{ background:linear-gradient(180deg,#7c2d2d,#5c1b1b); color:white }
    .small{ font-size:14px }
    @media (max-width:420px){ .calculator{ width:100%; } }
    `;

    const style = document.createElement("style");
    style.setAttribute("data-generated-by","react-calculator-single-file");
    style.innerHTML = css;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  // Evaluate expression safely: allow digits, spaces, parentheses, and +-*/. Reject others.
  const safeEval = (s) => {
    if (!s) return "";
    // remove leading zeros in numbers? keep it simple
    // allow parentheses and operators and dots and digits
    if (!/^[0-9+\-*/().\s]+$/.test(s)) return "Error";
    try {
      // eslint-disable-next-line no-new-func
      const val = Function(`"use strict"; return (${s})`)();
      if (val === Infinity || Number.isNaN(val)) return "Error";
      return String(val);
    } catch (e) {
      return "Error";
    }
  };

  const handlePress = (label) => {
    if (label === "C") {
      setExpr("");
      setResult("");
      return;
    }
    if (label === "DEL") {
      setExpr((p) => p.slice(0, -1));
      setResult((prev) => {
        const r = safeEval(expr.slice(0, -1));
        return r === "Error" ? "" : r;
      });
      return;
    }
    if (label === "=") {
      const r = safeEval(expr);
      setResult(r === "Error" ? "" : r);
      if (r !== "Error") setExpr(String(r));
      return;
    }
    // append other buttons
    setExpr((p) => {
      // prevent two operators in a row (except opening paren)
      const operators = "+-*/";
      if (operators.includes(label)) {
        if (!p) return p; // don't start with operator
        if (operators.includes(p.slice(-1))) {
          // replace last operator
          return p.slice(0, -1) + label;
        }
      }
      return p + label;
    });

    // update live result
    setTimeout(() => {
      const r = safeEval(expr + label);
      setResult(r === "Error" ? "" : r);
    }, 0);
  };

  // keyboard support
  useEffect(() => {
    const keyHandler = (e) => {
      const k = e.key;
      if ((/^[0-9]$/.test(k)) || k === "." || k === "+" || k === "-" || k === "*" || k === "/" || k === "(" || k === ")") {
        handlePress(k);
      } else if (k === "Enter") {
        e.preventDefault();
        handlePress("=");
      } else if (k === "Backspace") {
        handlePress("DEL");
      } else if (k.toLowerCase() === "c") {
        handlePress("C");
      }
    };
    window.addEventListener("keydown", keyHandler);
    return () => window.removeEventListener("keydown", keyHandler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expr]);

  return (
    <div className="calc-wrap">
      <div className="calculator" role="application" aria-label="Calculator">
        <div className="display" ref={displayRef}>
          <div className="expr small">{expr || "0"}</div>
          <div className="res">{result || (expr ? "…" : "0")}</div>
        </div>

        <div className="pad">
          {buttons.map((b) => {
            const cls = ["btn"];
            if (b === "C") cls.push("clear");
            else if (b === "=") cls.push("eq");
            else if ("+-*/".includes(b)) cls.push("op");
            return (
              <div
                key={b}
                className={cls.join(" ")}
                role="button"
                tabIndex={0}
                onClick={() => handlePress(b)}
                onKeyDown={(e) => { if (e.key === "Enter") handlePress(b); }}
              >
                {b}
              </div>
            );
          })}
        </div>

        <p style={{color:'#94a3b8',fontSize:12,marginTop:12}}>Tip: you can also use your keyboard (numbers, + - * /, Enter = evaluate, Backspace = delete).</p>
      </div>
    </div>
  );
}
