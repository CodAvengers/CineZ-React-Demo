import React, { useLayoutEffect, useRef, useState } from "react";

const ExpandableText = ({ text, lines = 4 }) => {
  const bodyRef = useRef(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  useLayoutEffect(() => {
    setExpanded(false);
  }, [text]);

  useLayoutEffect(() => {
    const el = bodyRef.current;
    if (!el || expanded) return undefined;

    const check = () => setOverflowing(el.scrollHeight > el.clientHeight + 1);
    check();
    const observer = new ResizeObserver(check);
    observer.observe(el);
    return () => observer.disconnect();
  }, [text, expanded]);

  return (
    <div className="watch-text">
      <p
        ref={bodyRef}
        className={`watch-text__body${expanded ? " is-expanded" : ""}`}
        style={{ "--lines": lines }}
      >
        {text}
      </p>
      {(overflowing || expanded) && (
        <button
          type="button"
          className="watch-text__toggle"
          onClick={() => setExpanded((value) => !value)}
          aria-expanded={expanded}
        >
          {expanded ? "Show less" : "Show more"}
        </button>
      )}
    </div>
  );
};

export default ExpandableText;
