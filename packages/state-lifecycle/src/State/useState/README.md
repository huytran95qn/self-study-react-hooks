# useState Hook

## What is useState?

`useState` is a React Hook that lets you add state to your functional components. State is data that changes over time and causes your component to re-render when updated.

## Basic Syntax

```jsx
const [state, setState] = useState(initialValue);
```

- `state`: The current value of your state
- `setState`: Function to update the state
- `initialValue`: The initial value when component first renders

**Naming Convention**: Use array destructuring with the pattern `[something, setSomething]`

## Examples

### Example 1: Simple Counter

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  
  return (
    <button onClick={() => setCount(count + 1)}>
      Count: {count}
    </button>
  );
}
```

**What happens**: Every click increases the count by 1 and re-renders the component.

### Example 2: String State

```jsx
function NameInput() {
  const [name, setName] = useState("John");
  
  return (
    <input 
      value={name}
      onChange={(e) => setName(e.target.value)}
    />
  );
}
```

**What happens**: As you type, the state updates with each keystroke.

### Example 3: Object State (Common Mistake ⚠️)

**❌ WRONG Way** - This will NOT trigger re-render:
```jsx
function UserProfile() {
  const [user, setUser] = useState({ name: "John", age: 30 });
  
  return (
    <button onClick={() => {
      user.age += 1;  // Mutating the object directly
      setUser(user);  // Same reference - no re-render!
    }}>
      Increase Age ({user.age})
    </button>
  );
}
```

**✅ CORRECT Way** - Create a new object:
```jsx
function UserProfile() {
  const [user, setUser] = useState({ name: "John", age: 30 });
  
  return (
    <button onClick={() => {
      setUser({ ...user, age: user.age + 1 }); // New object
    }}>
      Increase Age ({user.age})
    </button>
  );
}
```

### Example 4: Array State

```jsx
function TodoList() {
  const [todos, setTodos] = useState(["Learn React", "Build app"]);
  
  const addTodo = () => {
    setTodos([...todos, "New todo"]); // Create new array
  };
  
  return (
    <div>
      {todos.map((todo, index) => <div key={index}>{todo}</div>)}
      <button onClick={addTodo}>Add Todo</button>
    </div>
  );
}
```

### Example 5: Functional Updates

Use a function when new state depends on previous state:

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  
  const incrementThreeTimes = () => {
    // ❌ WRONG - will only increment once
    // setCount(count + 1);
    // setCount(count + 1);
    // setCount(count + 1);
    
    // ✅ CORRECT - will increment three times
    setCount(c => c + 1);
    setCount(c => c + 1);
    setCount(c => c + 1);
  };
  
  return <button onClick={incrementThreeTimes}>Count: {count}</button>;
}
```

## Important Rules ⚠️

### 1. Only Call at Top Level
```jsx
// ✅ CORRECT
function MyComponent() {
  const [count, setCount] = useState(0);
  
  if (condition) {
    // use count here
  }
}

// ❌ WRONG
function MyComponent() {
  if (condition) {
    const [count, setCount] = useState(0); // Never in conditions!
  }
}
```

**Why?** React relies on the order of Hook calls to track state correctly.

### 2. State Updates Are Asynchronous

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  
  const handleClick = () => {
    setCount(count + 1);
    console.log(count); // Still shows old value!
    // State updates happen after the function completes
  };
}
```

### 3. Objects and Arrays Need New References

React uses `Object.is()` comparison to detect changes. If you pass the same reference, React skips re-rendering.

```jsx
// ❌ WRONG - Same reference
const obj = { name: "John" };
obj.name = "Jane";
setState(obj);

// ✅ CORRECT - New reference
setState({ ...obj, name: "Jane" });
```

### 4. Lazy Initialization

If initial state requires expensive computation:

```jsx
// ❌ Runs on every render
const [state, setState] = useState(expensiveFunction());

// ✅ Runs only once
const [state, setState] = useState(() => expensiveFunction());
```

## Common Patterns

### Toggle Boolean
```jsx
const [isOpen, setIsOpen] = useState(false);

const toggle = () => setIsOpen(!isOpen);
// Or with functional update:
const toggle = () => setIsOpen(prev => !prev);
```

### Reset State
```jsx
const [count, setCount] = useState(0);
const reset = () => setCount(0);
```

### Multiple State Variables
```jsx
function Form() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [age, setAge] = useState(0);
  
  // It's fine to have multiple useState calls!
}
```

## Quick Reference

| Feature | Description |
|---------|-------------|
| **Returns** | Array with [currentState, setStateFunction] |
| **Re-render** | Triggered when setState is called with new value |
| **Comparison** | Uses `Object.is()` to detect changes |
| **Batching** | Multiple setState calls in same event are batched |
| **Strict Mode** | Calls initializer and updater twice in development |

## Tips for Better Performance 💡

1. **Split state** - Use multiple useState instead of one large object
2. **Avoid unnecessary objects** - Don't create new objects if value hasn't changed
3. **Use functional updates** - When new state depends on old state
4. **Consider useReducer** - For complex state logic with multiple sub-values

Troubleshooting:
1. I’ve updated the state, but logging gives me the old value 
This is because states behaves like a snapshot. Updating state requests another render with the new state value, but does not affect the count JavaScript variable in your already-running event handler.
If you need to use the next state, you can save it in a variable before passing it to the set function:

2. I’ve updated the state, but the screen doesn’t update 
=> Reference issue of Object and Array, React is using Object.is comparasion

3. I’m getting an error: “Too many re-renders” 
=> Request set many time

4. My initializer or updater function runs twice 
=> Strict Mode will re-call function twice instead of once
This development-only behavior helps you keep components pure.

5. I’m trying to set state to a function, but it gets called instead 
Because you’re passing a function, React assumes that someFunction is an initializer function, and that someOtherFunction is an updater function, so it tries to call them and store the result.
To actually store a function, you have to put () => before them in both cases. Then React will store the functions you pass.