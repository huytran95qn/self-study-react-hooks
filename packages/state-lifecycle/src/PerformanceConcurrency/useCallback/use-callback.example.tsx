import React from "react";

const Button = React.memo((
    { handleClick, children }: { handleClick: () => void; children: React.ReactNode }
) => {
  return <button onClick={handleClick}>{children}</button>;
});

export function UseCallbackExample(): React.JSX.Element {
    const [count, setCount] = React.useState(0);
    const handleClick = React.useCallback(() => {
        setCount((prevCount) => prevCount + 1);
    }, []);

    return (
        <div>
            <h2>UseCallback Example</h2>
            <p>Count: {count}</p>
            <Button handleClick={handleClick}>Increment</Button>
        </div>
    );
}