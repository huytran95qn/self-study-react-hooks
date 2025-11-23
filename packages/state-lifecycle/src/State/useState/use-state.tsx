import { useId, useState } from "react";

export function UseStateAgeCounter(): React.JSX.Element {
    const [age, setAge] = useState("UseStateAgeCounter");

    return (
        <button onClick={() => setAge(`${age} + 1`)}>Increase Age {age}</button>
    );
}

export function UseStateCount(): React.JSX.Element {
    const [count, setCount] = useState(0);
    return (
        <button onClick={() => setCount(count + 1)}>Increment {count}</button>
    );
}

export function UserStateObject(): React.JSX.Element {
    const [user, setUser] = useState({ name: "John", age: 30 });

    return (
        <div>
            <p>Name: {user.name}</p>
            <p>Age: {user.age}</p>
            <button onClick={() => {
                user.age += 1;

                setUser(user)
            }}>
                Increase Age
            </button>
        </div>
    );
}

export function UseStateSelfStudy(): React.JSX.Element {
    return (
        <div>
            <h2>This is useState Hook Self Study</h2>

            <UseStateCount />
            <UseStateAgeCounter />
            <UserStateObject />
        </div>
    );
}