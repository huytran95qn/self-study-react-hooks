# useCallback Hook

## What is useCallback?

`useCallback` is a React Hook that **caches (memoizes) a function** between re-renders. It returns the same function reference when dependencies haven't changed, preventing unnecessary re-renders of child components.

**Think of it as:** "Remember this function, and only create a new one when necessary."

## Syntax

```jsx
const cachedFunction = useCallback(() => {
  // Function code
}, [dependencies]);
```

## The Problem Without useCallback

```jsx
const Button = React.memo(({ onClick, children }) => {
  console.log('Button rendered');
  return <button onClick={onClick}>{children}</button>;
});

function Parent() {
  const [count, setCount] = useState(0);
  const [theme, setTheme] = useState('light');
  
  // ❌ New function created on every render
  const handleClick = () => {
    setCount(count + 1);
  };
  
  return (
    <div>
      <Button onClick={handleClick}>Click me</Button>
      {/* Button re-renders even when only theme changes! */}
      <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
        Toggle Theme
      </button>
    </div>
  );
}
```

**Problem:** Every time `Parent` re-renders (even for theme change), a new `handleClick` function is created with a different reference, causing `Button` to re-render unnecessarily despite using `React.memo`.

## The Solution With useCallback

```jsx
const Button = React.memo(({ onClick, children }) => {
  console.log('Button rendered');
  return <button onClick={onClick}>{children}</button>;
});

function Parent() {
  const [count, setCount] = useState(0);
  const [theme, setTheme] = useState('light');
  
  // ✅ Same function reference when dependencies don't change
  const handleClick = useCallback(() => {
    setCount(c => c + 1); // Use functional update
  }, []); // No dependencies - function never changes
  
  return (
    <div>
      <Button onClick={handleClick}>Click me</Button>
      {/* Button doesn't re-render when theme changes! */}
      <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
        Toggle Theme
      </button>
    </div>
  );
}
```

## How useCallback Works

### The Mechanism

```
1st Render:
  → Store function in cache (Fiber Node)
  → Return function reference

Subsequent Renders:
  → Check dependencies with Object.is()
  → If same: Return cached function reference ✅
  → If different: Create & cache new function
```

**Under the Hood:**
- Uses **Closure** to capture dependencies
- Stores function reference in **Fiber Node**
- Performs **Shallow Comparison** using `Object.is()`

### Memory Reference Illustration

```jsx
// Without useCallback
function Component() {
  const fn1 = () => {}; // Memory address: 0x001
  // Re-render
  const fn1 = () => {}; // Memory address: 0x002 (different!)
}

// With useCallback
function Component() {
  const fn1 = useCallback(() => {}, []); // Memory address: 0x001
  // Re-render
  const fn1 = useCallback(() => {}, []); // Memory address: 0x001 (same!)
}
```

## When to Use useCallback?

### ✅ Use useCallback when:

1. **Passing functions to React.memo components**
```jsx
const MemoChild = React.memo(({ onAction }) => {
  return <button onClick={onAction}>Action</button>;
});

const callback = useCallback(() => doSomething(), []);
return <MemoChild onAction={callback} />;
```

2. **Functions as useEffect dependencies**
```jsx
const fetchData = useCallback(() => {
  fetch('/api/data').then(setData);
}, []);

useEffect(() => {
  fetchData();
}, [fetchData]); // Won't cause infinite loops
```

3. **Custom hooks returning functions**
```jsx
function useAPI() {
  const fetchUser = useCallback((id) => {
    return fetch(`/api/users/${id}`);
  }, []);
  
  return { fetchUser };
}
```

### ❌ Don't use useCallback when:

1. **Function not passed to children**
```jsx
// ❌ Unnecessary
const handleClick = useCallback(() => {
  console.log('clicked');
}, []);

return <button onClick={handleClick}>Click</button>;

// ✅ Better - no child component, no memoization needed
const handleClick = () => {
  console.log('clicked');
};

return <button onClick={handleClick}>Click</button>;
```

2. **Child is not memoized**
```jsx
// ❌ Pointless - Child isn't wrapped in React.memo
const callback = useCallback(() => {}, []);
return <UnmemoizedChild onAction={callback} />;
```

3. **Simple inline handlers**
```jsx
// ✅ Fine for simple cases
return <button onClick={() => setCount(c => c + 1)}>+</button>;
```

## Examples

### Example 1: Preventing Child Re-renders

```jsx
// Memoized child component
const ExpensiveList = React.memo(({ onItemClick }) => {
  console.log('ExpensiveList rendered');
  
  return (
    <ul>
      {Array(1000).fill(0).map((_, i) => (
        <li key={i} onClick={() => onItemClick(i)}>
          Item {i}
        </li>
      ))}
    </ul>
  );
});

function Parent() {
  const [count, setCount] = useState(0);
  const [filter, setFilter] = useState('');
  
  // ✅ Memoized callback - ExpensiveList won't re-render when count changes
  const handleItemClick = useCallback((index) => {
    console.log('Clicked item:', index);
  }, []); // Empty deps - function never changes
  
  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
      
      <input 
        value={filter} 
        onChange={(e) => setFilter(e.target.value)} 
        placeholder="Filter..."
      />
      
      <ExpensiveList onItemClick={handleItemClick} />
    </div>
  );
}
```

### Example 2: useCallback with Dependencies

```jsx
function SearchComponent() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  
  // ✅ Function recreated only when query or category changes
  const handleSearch = useCallback(() => {
    console.log('Searching:', query, 'in', category);
    fetch(`/api/search?q=${query}&category=${category}`)
      .then(res => res.json())
      .then(data => console.log(data));
  }, [query, category]); // Dependencies
  
  return (
    <div>
      <input 
        value={query} 
        onChange={(e) => setQuery(e.target.value)} 
      />
      <select value={category} onChange={(e) => setCategory(e.target.value)}>
        <option value="all">All</option>
        <option value="products">Products</option>
        <option value="users">Users</option>
      </select>
      <SearchButton onSearch={handleSearch} />
    </div>
  );
}

const SearchButton = React.memo(({ onSearch }) => {
  console.log('SearchButton rendered');
  return <button onClick={onSearch}>Search</button>;
});
```

### Example 3: useCallback with useEffect

```jsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  
  // ✅ Memoized function prevents useEffect from running unnecessarily
  const fetchUser = useCallback(() => {
    console.log('Fetching user:', userId);
    fetch(`/api/users/${userId}`)
      .then(res => res.json())
      .then(setUser);
  }, [userId]); // Only recreate when userId changes
  
  useEffect(() => {
    fetchUser();
  }, [fetchUser]); // Safe dependency - won't cause infinite loops
  
  return <div>{user?.name}</div>;
}
```

### Example 4: Functional State Updates

```jsx
function Counter() {
  const [count, setCount] = useState(0);
  
  // ✅ Using functional update - no need for count in dependencies
  const increment = useCallback(() => {
    setCount(c => c + 1); // Get current value from parameter
  }, []); // Empty dependencies!
  
  const decrement = useCallback(() => {
    setCount(c => c - 1);
  }, []);
  
  const reset = useCallback(() => {
    setCount(0);
  }, []);
  
  return (
    <div>
      <p>Count: {count}</p>
      <CounterButtons 
        onIncrement={increment}
        onDecrement={decrement}
        onReset={reset}
      />
    </div>
  );
}

const CounterButtons = React.memo(({ onIncrement, onDecrement, onReset }) => {
  console.log('CounterButtons rendered');
  return (
    <div>
      <button onClick={onIncrement}>+</button>
      <button onClick={onDecrement}>-</button>
      <button onClick={onReset}>Reset</button>
    </div>
  );
});
```

### Example 5: Event Handlers with Parameters

```jsx
function TodoList({ todos }) {
  const [completedIds, setCompletedIds] = useState(new Set());
  
  // ✅ Returns a memoized function
  const handleToggle = useCallback((todoId) => {
    setCompletedIds(prev => {
      const next = new Set(prev);
      if (next.has(todoId)) {
        next.delete(todoId);
      } else {
        next.add(todoId);
      }
      return next;
    });
  }, []); // No dependencies needed with functional update
  
  return (
    <ul>
      {todos.map(todo => (
        <TodoItem 
          key={todo.id}
          todo={todo}
          onToggle={handleToggle}
          isCompleted={completedIds.has(todo.id)}
        />
      ))}
    </ul>
  );
}

const TodoItem = React.memo(({ todo, onToggle, isCompleted }) => {
  console.log('TodoItem rendered:', todo.id);
  return (
    <li>
      <input 
        type="checkbox"
        checked={isCompleted}
        onChange={() => onToggle(todo.id)}
      />
      {todo.text}
    </li>
  );
});
```

### Example 6: Custom Hook with useCallback

```jsx
function useDebounce(callback, delay) {
  const timeoutRef = useRef(null);
  
  // ✅ Return memoized debounced function
  return useCallback((...args) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    
    timeoutRef.current = setTimeout(() => {
      callback(...args);
    }, delay);
  }, [callback, delay]);
}

// Usage
function SearchBox() {
  const [query, setQuery] = useState('');
  
  const search = useCallback((searchQuery) => {
    console.log('Searching for:', searchQuery);
    fetch(`/api/search?q=${searchQuery}`);
  }, []);
  
  const debouncedSearch = useDebounce(search, 500);
  
  const handleChange = useCallback((e) => {
    const value = e.target.value;
    setQuery(value);
    debouncedSearch(value);
  }, [debouncedSearch]);
  
  return <input value={query} onChange={handleChange} />;
}
```

### Example 7: Multiple Callbacks with Different Dependencies

```jsx
function Dashboard({ userId, theme }) {
  const [data, setData] = useState(null);
  const [settings, setSettings] = useState(null);
  
  // Different dependencies for different callbacks
  const loadUserData = useCallback(() => {
    fetch(`/api/users/${userId}/data`).then(res => res.json()).then(setData);
  }, [userId]); // Only depends on userId
  
  const loadSettings = useCallback(() => {
    fetch(`/api/users/${userId}/settings`).then(res => res.json()).then(setSettings);
  }, [userId]); // Only depends on userId
  
  const applyTheme = useCallback(() => {
    document.body.className = theme;
  }, [theme]); // Only depends on theme
  
  useEffect(() => {
    loadUserData();
    loadSettings();
    applyTheme();
  }, [loadUserData, loadSettings, applyTheme]);
  
  return (
    <div>
      <DashboardActions 
        onRefreshData={loadUserData}
        onRefreshSettings={loadSettings}
      />
    </div>
  );
}

const DashboardActions = React.memo(({ onRefreshData, onRefreshSettings }) => {
  console.log('DashboardActions rendered');
  return (
    <div>
      <button onClick={onRefreshData}>Refresh Data</button>
      <button onClick={onRefreshSettings}>Refresh Settings</button>
    </div>
  );
});
```

### Example 8: Form Handlers

```jsx
function ContactForm({ onSubmit }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  
  // ✅ Memoized field update handler
  const handleFieldChange = useCallback((field) => {
    return (e) => {
      setFormData(prev => ({
        ...prev,
        [field]: e.target.value
      }));
    };
  }, []); // No dependencies needed
  
  // ✅ Memoized submit handler
  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    onSubmit(formData);
  }, [formData, onSubmit]);
  
  return (
    <form onSubmit={handleSubmit}>
      <FormField 
        label="Name"
        value={formData.name}
        onChange={handleFieldChange('name')}
      />
      <FormField 
        label="Email"
        value={formData.email}
        onChange={handleFieldChange('email')}
      />
      <FormField 
        label="Message"
        value={formData.message}
        onChange={handleFieldChange('message')}
      />
      <button type="submit">Submit</button>
    </form>
  );
}

const FormField = React.memo(({ label, value, onChange }) => {
  console.log('FormField rendered:', label);
  return (
    <div>
      <label>{label}</label>
      <input value={value} onChange={onChange} />
    </div>
  );
});
```

## Parameters

### `useCallback(fn, dependencies)`

#### 1. **fn** (required)
```jsx
() => {
  // Your function code
}
```
- The function you want to cache
- Can accept parameters
- Can contain any logic
- Executed when called, not during memoization

#### 2. **dependencies** (required)
```jsx
[dep1, dep2, dep3]
```
- Array of all reactive values used inside the function
- React compares with `Object.is()`
- Function recreated if any dependency changes
- Empty `[]` = function never changes

## Returns

Returns a **memoized function reference**:
- On first render: stores the function and returns it
- On subsequent renders: returns cached function if dependencies unchanged
- Creates new function only when dependencies change

## Important Rules ⚠️

### Rule 1: Always Include Dependencies

```jsx
// ❌ WRONG - Missing dependency
function Component({ userId }) {
  const fetchUser = useCallback(() => {
    fetch(`/api/users/${userId}`); // Uses userId but not in deps
  }, []); // Missing userId!
}

// ✅ CORRECT - All dependencies included
function Component({ userId }) {
  const fetchUser = useCallback(() => {
    fetch(`/api/users/${userId}`);
  }, [userId]); // userId included
}
```

### Rule 2: Use Functional Updates to Reduce Dependencies

```jsx
// ❌ Needs count in dependencies
const increment = useCallback(() => {
  setCount(count + 1);
}, [count]); // Function recreated every time count changes

// ✅ No dependencies needed
const increment = useCallback(() => {
  setCount(c => c + 1); // Get current value from parameter
}, []); // Empty dependencies!
```

### Rule 3: Call at Top Level

```jsx
// ✅ CORRECT
function Component() {
  const callback = useCallback(() => {}, []);
}

// ❌ WRONG - Inside condition
function Component() {
  if (condition) {
    const callback = useCallback(() => {}, []);
  }
}

// ❌ WRONG - Inside loop
function Component() {
  items.map(() => {
    const callback = useCallback(() => {}, []);
  });
}
```

### Rule 4: Only Optimize When Needed

```jsx
// ❌ UNNECESSARY - No memoized child
function Component() {
  const callback = useCallback(() => {}, []);
  return <div onClick={callback}>Click</div>;
}

// ✅ NEEDED - Memoized child
function Component() {
  const callback = useCallback(() => {}, []);
  return <MemoizedChild onClick={callback} />;
}
```

## useCallback vs useMemo

| Feature | useCallback | useMemo |
|---------|-------------|---------|
| **Returns** | Function | Any value |
| **Purpose** | Memoize function reference | Memoize calculation result |
| **Syntax** | `useCallback(fn, deps)` | `useMemo(() => value, deps)` |
| **Use Case** | Prevent function recreation | Avoid expensive calculations |

### They Are Equivalent!

```jsx
// These do the same thing:
const fn1 = useCallback(() => {
  return doSomething();
}, []);

const fn2 = useMemo(() => {
  return () => doSomething();
}, []);

// useCallback is syntactic sugar for useMemo returning a function
```

### When to Use Each

```jsx
// useCallback - for function references
const handleClick = useCallback(() => {
  console.log('clicked');
}, []);

// useMemo - for computed values
const expensiveValue = useMemo(() => {
  return computeExpensiveValue(data);
}, [data]);
```

## Common Patterns

### Pattern 1: Multiple Event Handlers

```jsx
const handlers = useMemo(() => ({
  onClick: () => handleClick(),
  onHover: () => handleHover(),
  onFocus: () => handleFocus()
}), []); // All handlers in one object

// Or separately:
const onClick = useCallback(() => handleClick(), []);
const onHover = useCallback(() => handleHover(), []);
const onFocus = useCallback(() => handleFocus(), []);
```

### Pattern 2: Callback Factory

```jsx
const createHandler = useCallback((id) => {
  return () => {
    console.log('Handle item:', id);
  };
}, []);

// Usage
items.map(item => (
  <button key={item.id} onClick={createHandler(item.id)}>
    {item.name}
  </button>
))
```

### Pattern 3: Conditional Callbacks

```jsx
const handleAction = useCallback(() => {
  if (isEnabled) {
    doAction();
  } else {
    showWarning();
  }
}, [isEnabled]);
```

## Performance Considerations

### useCallback is NOT about performance of the function itself

```jsx
// ❌ MISCONCEPTION
// useCallback doesn't make the function run faster
const slowFunction = useCallback(() => {
  // Still slow
  for (let i = 0; i < 1000000; i++) {}
}, []);

// ✅ REALITY
// useCallback prevents child re-renders by maintaining reference equality
const callback = useCallback(() => {
  doSomething();
}, []);

return <MemoizedChild onAction={callback} />; // Child doesn't re-render
```

### Memory Overhead

```jsx
// useCallback has a small memory cost
const callback = useCallback(() => {
  return data;
}, [data]); // Stores function + dependencies in memory

// Only worth it when preventing expensive re-renders
```

## Debugging useCallback

### Check if callback is recreated

```jsx
function Component() {
  const callback = useCallback(() => {
    console.log('Function created');
  }, [deps]);
  
  // Log on every render
  console.log('Component rendered');
  
  // If you see "Function created" less than "Component rendered",
  // useCallback is working!
}
```

### React DevTools Profiler

1. Open React DevTools
2. Go to Profiler tab
3. Record a session
4. Check if memoized children are skipped

### Use Console to Check Reference Equality

```jsx
const callbackRef = useRef();

const callback = useCallback(() => {}, [deps]);

if (callbackRef.current !== callback) {
  console.log('Callback changed!');
  callbackRef.current = callback;
}
```

## Common Mistakes

### Mistake 1: Forgetting Dependencies

```jsx
// ❌ Missing dependency
const handleSubmit = useCallback(() => {
  submitForm(formData); // Uses formData
}, []); // But formData not in dependencies!

// ✅ Fixed
const handleSubmit = useCallback(() => {
  submitForm(formData);
}, [formData]);
```

### Mistake 2: Overusing useCallback

```jsx
// ❌ Unnecessary - no memoized children
function Component() {
  const handleClick = useCallback(() => {}, []);
  const handleHover = useCallback(() => {}, []);
  const handleFocus = useCallback(() => {}, []);
  
  return <div onClick={handleClick}>...</div>;
}
```

### Mistake 3: New Objects/Arrays in Dependencies

```jsx
// ❌ Object recreated every render - callback always changes
function Component() {
  const options = { key: 'value' }; // New object every time
  
  const callback = useCallback(() => {
    process(options);
  }, [options]); // Callback recreated every render!
}

// ✅ Fixed - stable dependency
function Component() {
  const options = useMemo(() => ({ key: 'value' }), []);
  
  const callback = useCallback(() => {
    process(options);
  }, [options]); // Now stable
}
```

## Key Takeaways 💡

1. **Function reference stability** - Maintains same reference across renders
2. **Prevents child re-renders** - Use with React.memo for optimization
3. **useEffect dependencies** - Prevents infinite loops
4. **Not about function speed** - Doesn't make function execution faster
5. **Functional updates** - Reduce dependencies with `setState(prev => ...)`
6. **Include all dependencies** - Avoid stale closures
7. **Don't overuse** - Only optimize when passing to memoized children
8. **Memory trade-off** - Small overhead for storing function reference

## Summary

**Use `useCallback()` when:**
- Passing functions to `React.memo` components
- Function is a dependency of `useEffect`, `useMemo`, or other hooks
- Creating custom hooks that return functions
- Optimizing performance in large lists with memoized items

**Don't use `useCallback()` for:**
- Functions not passed to children
- Children not wrapped in `React.memo`
- Simple inline event handlers
- Premature optimization

**Remember:** 
- useCallback maintains **function reference equality**
- It does NOT make the function itself faster
- Always measure performance before optimizing
- Use functional updates to minimize dependencies