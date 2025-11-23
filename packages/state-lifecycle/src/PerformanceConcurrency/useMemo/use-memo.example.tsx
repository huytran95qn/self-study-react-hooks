import React from "react";
import { useMemo, useState } from "react";

export const ChildBox = React.memo(({ config }: { config: React.CSSProperties }): React.JSX.Element => {
    return <div style={config}>I am a heavy box</div>;
});

export function WithoutUseMemoExample(): React.JSX.Element {
    const [count, setCount] = useState(0);
    const [dark, setDark] = useState(false);
    const boxStyle = { background: dark ? "black" : "white", color: dark ? "white" : "black", padding: "2rem" };

    const doubleCount = (() => {
        console.log("Calculating doubleCount...");
        return count + 1;
    })();

    return (
        <div>
            <ChildBox config={boxStyle} />
            <p>Double Count: {doubleCount}</p>
            <button onClick={() => setCount(count + 1)}>Increment Count ({count})</button>
            <button onClick={() => setDark(!dark)}>Toggle Dark Mode</button>
        </div>
    );
}

export function UseMemoExample(): React.JSX.Element {
    const [count, setCount] = useState(0);
    const [dark, setDark] = useState(false);
    const boxStyle = useMemo(
        () => ({ background: dark ? "black" : "white", color: dark ? "white" : "black", padding: "2rem" }),
        [dark]
    );

    const doubleCount = useMemo(() => {
        console.log("Calculating doubleCount...");
        return count + 1;
    }, [count]);

    return (
        <div>
            <ChildBox config={boxStyle} />
            <p>Double Count: {doubleCount}</p>
            <button onClick={() => setCount(count + 1)}>Increment Count ({count})</button>
            <button onClick={() => setDark(!dark)}>Toggle Dark Mode</button>
        </div>
    );
}