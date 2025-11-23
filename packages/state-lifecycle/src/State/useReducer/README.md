# useReducer Hook

## What is useReducer?

`useReducer` is a React Hook for managing complex state logic. It's particularly useful when:
- You have complex state with multiple sub-values
- The next state depends on the previous state
- You need to manage related state updates together
- You want centralized state logic that's easier to test

**A reducer is a pure function** that takes the current state and an action, then returns a new state.

## Syntax

```jsx
const [state, dispatch] = useReducer(reducer, initialState);
```

## When to Use useReducer vs useState?

| Scenario | Use `useState` | Use `useReducer` |
|----------|----------------|------------------|
| State complexity | Simple values | Complex objects with multiple fields |
| State updates | Independent | Related/interdependent |
| Update logic | Simple | Complex with multiple cases |
| Number of state variables | Few (1-3) | Many related values |
| Testing | Inline logic | Easier to test reducer separately |

## How useReducer Works

```
1. Component renders with initial state
2. User action triggers → dispatch({ type: 'ACTION_TYPE', payload: data })
3. React calls reducer(currentState, action)
4. Reducer returns new state
5. Component re-renders with new state
```

**Flow Diagram:**
```
Component → dispatch(action) → Reducer Function → New State → Re-render
```

## Basic Example: Counter

```jsx
import { useReducer } from 'react';

// 1. Define reducer function
function reducer(state, action) {
  switch (action.type) {
    case 'increment':
      return { count: state.count + 1 };
    case 'decrement':
      return { count: state.count - 1 };
    case 'reset':
      return { count: 0 };
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

// 2. Use in component
function Counter() {
  const [state, dispatch] = useReducer(reducer, { count: 0 });
  
  return (
    <div>
      <p>Count: {state.count}</p>
      <button onClick={() => dispatch({ type: 'increment' })}>+</button>
      <button onClick={() => dispatch({ type: 'decrement' })}>-</button>
      <button onClick={() => dispatch({ type: 'reset' })}>Reset</button>
    </div>
  );
}
```

## More Examples

### Example 1: Todo List

```jsx
function todoReducer(state, action) {
  switch (action.type) {
    case 'add':
      return [...state, { id: Date.now(), text: action.text, done: false }];
    case 'toggle':
      return state.map(todo =>
        todo.id === action.id ? { ...todo, done: !todo.done } : todo
      );
    case 'delete':
      return state.filter(todo => todo.id !== action.id);
    default:
      return state;
  }
}

function TodoList() {
  const [todos, dispatch] = useReducer(todoReducer, []);
  
  return (
    <div>
      <button onClick={() => dispatch({ type: 'add', text: 'New task' })}>
        Add Todo
      </button>
      {todos.map(todo => (
        <div key={todo.id}>
          <input
            type="checkbox"
            checked={todo.done}
            onChange={() => dispatch({ type: 'toggle', id: todo.id })}
          />
          <span>{todo.text}</span>
          <button onClick={() => dispatch({ type: 'delete', id: todo.id })}>
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}
```

### Example 2: Form State

```jsx
function formReducer(state, action) {
  switch (action.type) {
    case 'update_field':
      return { ...state, [action.field]: action.value };
    case 'reset':
      return { name: '', email: '', message: '' };
    case 'submit':
      return { ...state, isSubmitting: true };
    default:
      return state;
  }
}

function ContactForm() {
  const [state, dispatch] = useReducer(formReducer, {
    name: '',
    email: '',
    message: '',
    isSubmitting: false
  });
  
  return (
    <form>
      <input
        value={state.name}
        onChange={(e) => dispatch({
          type: 'update_field',
          field: 'name',
          value: e.target.value
        })}
      />
      {/* More form fields... */}
    </form>
  );
}
```

### Example 3: TypeScript Version

```tsx
type State = { count: number };
type Action = 
  | { type: 'increment' }
  | { type: 'decrement' }
  | { type: 'set'; value: number };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'increment':
      return { count: state.count + 1 };
    case 'decrement':
      return { count: state.count - 1 };
    case 'set':
      return { count: action.value };
    default:
      return state;
  }
}

function TypedCounter() {
  const [state, dispatch] = useReducer(reducer, { count: 0 });
  // TypeScript ensures type safety for actions
  return <div>Count: {state.count}</div>;
}
```

## Parameters

### `useReducer(reducer, initialArg, init?)`

#### 1. **reducer** (required)
```jsx
function reducer(state, action) {
  // Return new state based on action
  return newState;
}
```
- Must be a **pure function**
- Takes current `state` and `action` as parameters
- Returns the new state
- Should not mutate state directly

#### 2. **initialArg** (required)
- The initial value for your state
- Can be any type: object, array, number, string, etc.

#### 3. **init** (optional)
```jsx
function init(initialArg) {
  // Perform expensive computation
  return initialState;
}

const [state, dispatch] = useReducer(reducer, initialValue, init);
```
- Initializer function for lazy initialization
- Useful for expensive initial state calculations
- Only runs once on component mount

## Returns

`useReducer` returns an array with exactly 2 elements:

### 1. **state**
- The current state value
- Updated after each dispatch

### 2. **dispatch**
```jsx
dispatch({ type: 'ACTION_TYPE', payload: data });
```
- Function to send actions to the reducer
- Triggers state updates
- Has **stable identity** (doesn't change between re-renders)
- Good for passing to child components (won't cause unnecessary re-renders)

## Important Rules ⚠️

### Rule 1: Reducer Must Be Pure

```jsx
// ✅ CORRECT - Returns new object
function reducer(state, action) {
  switch (action.type) {
    case 'increment':
      return { count: state.count + 1 }; // New object
    default:
      return state;
  }
}

// ❌ WRONG - Mutates state
function reducer(state, action) {
  switch (action.type) {
    case 'increment':
      state.count++; // Mutation! Don't do this
      return state;
    default:
      return state;
  }
}
```

### Rule 2: Always Return State in Default Case

```jsx
// ✅ CORRECT
function reducer(state, action) {
  switch (action.type) {
    case 'increment':
      return { count: state.count + 1 };
    default:
      return state; // Always return state
  }
}

// ❌ WRONG
function reducer(state, action) {
  if (action.type === 'increment') {
    return { count: state.count + 1 };
  }
  // Implicitly returns undefined!
}
```

### Rule 3: Spread Existing State

```jsx
// ✅ CORRECT - Preserves other fields
return { ...state, count: state.count + 1 };

// ❌ WRONG - Loses other state fields
return { count: state.count + 1 };
```

### Rule 4: Call at Top Level

```jsx
// ✅ CORRECT
function MyComponent() {
  const [state, dispatch] = useReducer(reducer, initialState);
  // Use state here
}

// ❌ WRONG - Inside condition
function MyComponent() {
  if (condition) {
    const [state, dispatch] = useReducer(reducer, initialState);
  }
}
```

## Common Patterns

### Pattern 1: Action with Payload

```jsx
dispatch({ type: 'update_user', id: 123, name: 'John' });

function reducer(state, action) {
  switch (action.type) {
    case 'update_user':
      return state.map(user =>
        user.id === action.id
          ? { ...user, name: action.name }
          : user
      );
    default:
      return state;
  }
}
```

### Pattern 2: Using with Context (Global State)

```jsx
const StateContext = createContext();
const DispatchContext = createContext();

function App() {
  const [state, dispatch] = useReducer(reducer, initialState);
  
  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        <ChildComponents />
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}

// In child components
function ChildComponent() {
  const state = useContext(StateContext);
  const dispatch = useContext(DispatchContext);
  
  return <button onClick={() => dispatch({ type: 'action' })}>Click</button>;
}
```

### Pattern 3: Combining Multiple Reducers

```jsx
function appReducer(state, action) {
  return {
    user: userReducer(state.user, action),
    todos: todoReducer(state.todos, action),
    settings: settingsReducer(state.settings, action)
  };
}
```

## Troubleshooting

### 1. I've dispatched an action, but logging gives me the old state value

**Problem:** State updates are asynchronous.

```jsx
// ❌ Problem
const handleClick = () => {
  dispatch({ type: 'increment' });
  console.log(state.count); // Still shows old value!
};

// ✅ Solution: Log in useEffect or next render
useEffect(() => {
  console.log(state.count); // Shows updated value
}, [state.count]);
```

### 2. I've dispatched an action, but the screen doesn't update

**Cause:** You're mutating state instead of creating a new object.

```jsx
// ❌ WRONG - Mutation
function reducer(state, action) {
  state.count++; // Modifying existing object
  return state; // Same reference!
}

// ✅ CORRECT - New object
function reducer(state, action) {
  return { ...state, count: state.count + 1 }; // New reference
}
```

**Why?** React uses `Object.is()` to compare references. If you return the same object, React thinks nothing changed.

### 3. A part of my reducer state becomes undefined after dispatching

**Cause:** Not spreading the existing state.

```jsx
// ❌ WRONG - Loses other properties
return { count: state.count + 1 }; // name, email, etc. are lost!

// ✅ CORRECT - Keeps all properties
return { ...state, count: state.count + 1 };
```

### 4. My entire reducer state becomes undefined after dispatching

**Cause:** No default case or not returning state.

```jsx
// ❌ WRONG
function reducer(state, action) {
  if (action.type === 'increment') {
    return { count: state.count + 1 };
  }
  // Returns undefined for other actions
}

// ✅ CORRECT
function reducer(state, action) {
  switch (action.type) {
    case 'increment':
      return { count: state.count + 1 };
    default:
      return state; // Always return current state
  }
}
```

### 5. I'm getting an error: "Too many re-renders"

**Cause:** Calling dispatch during render.

```jsx
// ❌ WRONG - Infinite loop
function Component() {
  const [state, dispatch] = useReducer(reducer, initialState);
  dispatch({ type: 'action' }); // Called every render!
  return <div>Content</div>;
}

// ✅ CORRECT - Call in event handler or useEffect
function Component() {
  const [state, dispatch] = useReducer(reducer, initialState);
  
  // Option 1: In event handler
  const handleClick = () => {
    dispatch({ type: 'action' });
  };
  
  // Option 2: In useEffect (runs once on mount)
  useEffect(() => {
    dispatch({ type: 'action' });
  }, []);
  
  return <button onClick={handleClick}>Click</button>;
}
```

### 6. My reducer or initializer function runs twice

**Cause:** React Strict Mode (in development only).

**Solution:** This is intentional behavior to help find bugs. Your reducer should be pure, so running twice shouldn't cause problems. This won't happen in production builds.

## Comparison: useState vs useReducer

### When you have this with useState:

```jsx
function ShoppingCart() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [discount, setDiscount] = useState(0);
  
  const addItem = (item) => {
    setItems([...items, item]);
    setTotal(total + item.price); // Easy to forget!
  };
  
  // Managing multiple related states is error-prone
}
```

### Consider refactoring to useReducer:

```jsx
function cartReducer(state, action) {
  switch (action.type) {
    case 'add_item':
      return {
        ...state,
        items: [...state.items, action.item],
        total: state.total + action.item.price // Centralized logic
      };
    case 'apply_discount':
      return { ...state, discount: action.discount };
    default:
      return state;
  }
}

function ShoppingCart() {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    total: 0,
    discount: 0
  });
  
  const addItem = (item) => dispatch({ type: 'add_item', item });
  // Logic is centralized, easier to maintain
}
```

## Key Takeaways 💡

1. **useReducer is better for complex state** with multiple related values
2. **Reducer must be pure** - no mutations, no side effects
3. **Always return new objects** - React detects changes by reference
4. **dispatch has stable identity** - safe to pass to child components
5. **Centralized logic** - All state transitions in one place
6. **Easier testing** - Reducer is just a pure function
7. **Great with TypeScript** - Type-safe actions and state
