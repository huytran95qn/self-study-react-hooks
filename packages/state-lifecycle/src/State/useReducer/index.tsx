import { useReducer } from "react";

function reducer(
    state: { count: number },
    action: { type: 'increment' | 'decrement' }
) {
    switch (action.type) {
        case 'increment':
            return { count: state.count + 1 };
        case 'decrement':
            return { count: state.count - 1 };
        default:
            throw new Error();
    }
}

const initialState = { count: 0 };

export function UseReducerSelfStudy(): React.JSX.Element {
    const [state, dispatch] = useReducer(reducer, initialState);

    return (
        <div>
            <h2>This is useReducer Hook Self Study</h2>
            <p>Count: {state.count}</p>
            <button onClick={() => dispatch({ type: 'increment' })}>Increment</button>
            <button onClick={() => dispatch({ type: 'decrement' })}>Decrement</button>
        </div>
    );
}