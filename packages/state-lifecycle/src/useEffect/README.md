# useEffect Hook

## What is useEffect?

`useEffect` is a React Hook that lets you **synchronize your component with external systems** like:
- Fetching data from APIs
- Setting up subscriptions
- Manually manipulating the DOM
- Setting up timers
- Connecting to external services (WebSocket, chat servers, etc.)

**Think of it as:** "After React renders/updates the UI, run this side effect code."

## Syntax

```jsx
useEffect(setup, dependencies?)
```

## Basic Structure

```jsx
useEffect(() => {
  // 1. Setup code runs after render
  console.log('Effect runs');
  
  return () => {
    // 2. Cleanup code (optional)
    console.log('Cleanup runs before next effect or unmount');
  };
}, [dependencies]); // 3. Dependencies array
```

## When Does useEffect Run?

| Dependency Array | When Effect Runs | Example Use Case |
|-----------------|------------------|------------------|
| `[a, b]` | After mount + when `a` or `b` changes | Fetch data when ID changes |
| `[]` | Only once after mount | Subscribe to service once |
| No array (omit) | After every render | Usually a mistake! |

## Examples

### Example 1: Run Once on Mount (Like componentDidMount)

```jsx
function UserProfile() {
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    // This runs ONCE after first render
    fetch('/api/user')
      .then(res => res.json())
      .then(data => setUser(data));
    
    console.log('Component mounted!');
  }, []); // Empty array = run once
  
  return <div>{user?.name}</div>;
}
```

**Use case:** Fetching initial data, setting up analytics, etc.

### Example 2: Run When Dependencies Change

```jsx
function SearchResults({ query }) {
  const [results, setResults] = useState([]);
  
  useEffect(() => {
    // Runs when 'query' changes
    if (query) {
      fetch(`/api/search?q=${query}`)
        .then(res => res.json())
        .then(data => setResults(data));
    }
  }, [query]); // Runs when query changes
  
  return (
    <ul>
      {results.map(item => <li key={item.id}>{item.name}</li>)}
    </ul>
  );
}
```

**Use case:** Fetch data when search query, user ID, or filter changes.

### Example 3: Cleanup Function (Unsubscribe/Cancel)

```jsx
function Timer() {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    // Setup: Start interval
    const intervalId = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
    
    // Cleanup: Clear interval when component unmounts
    return () => {
      clearInterval(intervalId);
      console.log('Timer cleaned up');
    };
  }, []); // Empty array = only setup once
  
  return <div>Timer: {count}s</div>;
}
```

**Use case:** Timers, subscriptions, event listeners - anything that needs cleanup.

### Example 4: Event Listeners

```jsx
function WindowSize() {
  const [width, setWidth] = useState(window.innerWidth);
  
  useEffect(() => {
    // Setup: Add event listener
    const handleResize = () => {
      setWidth(window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    
    // Cleanup: Remove event listener
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []); // No dependencies = listener stays the same
  
  return <div>Window width: {width}px</div>;
}
```

**When cleanup runs:**
- Before the component unmounts
- Before re-running the effect (if dependencies change)

### Example 5: External Connection (Like WebSocket)

```jsx
function ChatRoom({ roomId }) {
  useEffect(() => {
    // Setup: Connect to chat room
    const connection = createConnection(roomId);
    connection.connect();
    console.log(`✅ Connected to room: ${roomId}`);
    
    // Cleanup: Disconnect when roomId changes or unmount
    return () => {
      connection.disconnect();
      console.log(`❌ Disconnected from room: ${roomId}`);
    };
  }, [roomId]); // Reconnect when roomId changes
  
  return <div>Chat Room: {roomId}</div>;
}
```

**What happens:**
1. Component mounts → Connect to room "general"
2. `roomId` changes to "help" → Disconnect from "general" → Connect to "help"
3. Component unmounts → Disconnect from "help"

### Example 6: Document Title

```jsx
function PageTitle({ title }) {
  useEffect(() => {
    // Update document title
    document.title = title;
    
    // Optional: Reset on unmount
    return () => {
      document.title = 'My App';
    };
  }, [title]); // Update when title changes
  
  return <h1>{title}</h1>;
}
```

### Example 7: Fetching Data with Abort Controller

```jsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Setup: Create abort controller
    const abortController = new AbortController();
    
    async function fetchUser() {
      try {
        setLoading(true);
        const response = await fetch(`/api/users/${userId}`, {
          signal: abortController.signal // Attach abort signal
        });
        const data = await response.json();
        setUser(data);
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Fetch error:', error);
        }
      } finally {
        setLoading(false);
      }
    }
    
    fetchUser();
    
    // Cleanup: Abort fetch if userId changes or unmount
    return () => {
      abortController.abort();
    };
  }, [userId]); // Re-fetch when userId changes
  
  if (loading) return <div>Loading...</div>;
  return <div>{user?.name}</div>;
}
```

**Why cleanup?** If user navigates away or userId changes quickly, we don't want old requests to complete.

### Example 8: Local Storage Sync

```jsx
function ThemeToggle() {
  const [theme, setTheme] = useState('light');
  
  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []); // Only on mount
  
  // Save theme to localStorage when it changes
  useEffect(() => {
    localStorage.setItem('theme', theme);
    document.body.className = theme;
  }, [theme]); // When theme changes
  
  return (
    <button onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
      Current: {theme}
    </button>
  );
}
```

## Parameters

### `useEffect(setup, dependencies?)`

#### 1. **setup** (required)
```jsx
() => {
  // Your effect logic
  return () => {
    // Optional cleanup
  };
}
```
- Function containing your effect logic
- Runs **after** React updates the DOM
- Can optionally return a cleanup function
- Cleanup runs before the next effect or on unmount

#### 2. **dependencies** (optional but recommended)
```jsx
[dep1, dep2, dep3]
```
- Array of reactive values (props, state, variables)
- React compares each value with `Object.is()`
- Effect re-runs only if dependencies change
- Must have constant number of items
- **Omitting causes effect to run after every render** (usually a bug!)

## Dependency Array Rules

### ✅ Include All Dependencies

```jsx
function Example({ userId, filter }) {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    // Uses userId and filter - both must be in dependencies
    fetchData(userId, filter).then(setData);
  }, [userId, filter]); // ✅ Correct
}
```

### ❌ Missing Dependencies

```jsx
function Example({ userId }) {
  const [data, setData] = useState([]);
  
  useEffect(() => {
    fetchData(userId).then(setData);
  }, []); // ❌ Missing userId - will use stale value!
}
```

### Empty Array vs No Array

```jsx
// ✅ Run once on mount
useEffect(() => {
  console.log('Once');
}, []);

// ❌ Run on every render (usually wrong!)
useEffect(() => {
  console.log('Every render!'); // Runs too much
}); // No array
```

## Important Rules ⚠️

### Rule 1: Call at Top Level

```jsx
// ✅ CORRECT
function MyComponent() {
  useEffect(() => {
    console.log('Good');
  }, []);
}

// ❌ WRONG - Inside condition
function MyComponent() {
  if (condition) {
    useEffect(() => { }, []); // Never do this!
  }
}
```

### Rule 2: Don't Lie About Dependencies

```jsx
// ❌ WRONG - Missing count
function Counter() {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    const id = setInterval(() => {
      console.log(count); // Uses count
    }, 1000);
    return () => clearInterval(id);
  }, []); // Missing count - will always log 0!
}

// ✅ CORRECT - Include count OR use functional update
function Counter() {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => c + 1); // Functional update - no dependency needed
    }, 1000);
    return () => clearInterval(id);
  }, []); // Now correct!
}
```

### Rule 3: Effects Don't Block Rendering

```jsx
function MyComponent() {
  const [data, setData] = useState(null);
  
  useEffect(() => {
    // This runs AFTER the component renders
    // User sees the UI first, then effect runs
    fetchData().then(setData);
  }, []);
  
  return <div>{data || 'Loading...'}</div>;
  // "Loading..." appears immediately
}
```

### Rule 4: Cleanup Old Effects Before Running New Ones

```jsx
function SearchBox({ query }) {
  useEffect(() => {
    console.log(`Searching for: ${query}`);
    
    return () => {
      console.log(`Cleanup search for: ${query}`);
    };
  }, [query]);
}

// What happens:
// 1. Mount: Search for "cat"
// 2. Change to "dog": Cleanup "cat" → Search for "dog"
// 3. Change to "bird": Cleanup "dog" → Search for "bird"
// 4. Unmount: Cleanup "bird"
```

## Common Patterns

### Pattern 1: Conditional Effect Logic

```jsx
useEffect(() => {
  if (userId) { // Check condition inside effect
    fetchUser(userId).then(setUser);
  }
}, [userId]);
```

### Pattern 2: Multiple Independent Effects

```jsx
// ✅ GOOD - Separate concerns
function Profile({ userId }) {
  // Effect 1: Fetch user
  useEffect(() => {
    fetchUser(userId).then(setUser);
  }, [userId]);
  
  // Effect 2: Track analytics
  useEffect(() => {
    trackPageView(userId);
  }, [userId]);
  
  // Better than one large effect!
}
```

### Pattern 3: Avoiding Object/Function Dependencies

```jsx
// ❌ BAD - Object recreated every render
function Example({ userId }) {
  const options = { method: 'GET', userId }; // New object every render!
  
  useEffect(() => {
    fetchData(options);
  }, [options]); // Effect runs every render
}

// ✅ GOOD - Only depend on primitive values
function Example({ userId }) {
  useEffect(() => {
    const options = { method: 'GET', userId }; // Create inside effect
    fetchData(options);
  }, [userId]); // Only userId dependency
}
```

## Troubleshooting

### 1. My Effect runs twice when the component mounts

**Cause:** React Strict Mode (development only).

```jsx
useEffect(() => {
  console.log('Mount'); // Logs twice in development
  return () => console.log('Cleanup');
}, []);
```

**Solution:** This is intentional! React tests that your cleanup works properly. It won't happen in production.

**Pattern:**
```
Development: Mount → Cleanup → Mount
Production: Mount
```

### 2. My Effect runs after every re-render

**Cause:** Missing or incorrect dependency array.

```jsx
// ❌ WRONG - Runs every render
useEffect(() => {
  fetchData();
}); // No dependency array!

// ✅ CORRECT - Runs once
useEffect(() => {
  fetchData();
}, []); // Empty array
```

### 3. My Effect keeps re-running in an infinite cycle

**Cause:** Effect updates state that's in its dependencies.

```jsx
// ❌ INFINITE LOOP
function Example() {
  const [count, setCount] = useState(0);
  
  useEffect(() => {
    setCount(count + 1); // Updates state
  }, [count]); // Depends on count - infinite loop!
}

// ✅ SOLUTION 1 - Remove dependency if not needed
useEffect(() => {
  setCount(c => c + 1); // Functional update
}, []); // Runs once

// ✅ SOLUTION 2 - Add condition
useEffect(() => {
  if (count < 10) { // Stop condition
    setCount(count + 1);
  }
}, [count]);
```

**Another common cause:** Object/function in dependencies

```jsx
// ❌ INFINITE LOOP
function Example() {
  const options = { method: 'GET' }; // New object every render!
  
  useEffect(() => {
    fetch('/api', options);
  }, [options]); // Options always "different"
}

// ✅ SOLUTION - useMemo or move inside effect
function Example() {
  useEffect(() => {
    const options = { method: 'GET' };
    fetch('/api', options);
  }, []); // No object dependency
}
```

### 4. My cleanup logic runs even though my component didn't unmount

**Cause:** Dependencies changed, so React runs cleanup before the next effect.

```jsx
function Example({ userId }) {
  useEffect(() => {
    console.log(`Subscribe to ${userId}`);
    
    return () => {
      console.log(`Unsubscribe from ${userId}`);
    };
  }, [userId]);
}

// userId changes from 1 to 2:
// 1. "Unsubscribe from 1" (cleanup)
// 2. "Subscribe to 2" (new effect)
```

**This is correct behavior!** Prevents memory leaks and stale subscriptions.

### 5. My Effect does something visual, and I see a flicker before it runs

**Cause:** `useEffect` runs after browser paints the screen.

**Solution:** Use `useLayoutEffect` for visual updates.

```jsx
// ❌ Flickers - useEffect runs after paint
useEffect(() => {
  tooltipRef.current.style.top = calculatePosition();
}, []);

// ✅ No flicker - useLayoutEffect runs before paint
useLayoutEffect(() => {
  tooltipRef.current.style.top = calculatePosition();
}, []);
```

**When to use `useLayoutEffect`:**
- Measuring DOM elements
- Positioning tooltips/popovers
- Any visual update that would cause noticeable flicker

## When NOT to Use useEffect

### ❌ Don't use for simple calculations

```jsx
// ❌ BAD
function Example({ price, quantity }) {
  const [total, setTotal] = useState(0);
  
  useEffect(() => {
    setTotal(price * quantity);
  }, [price, quantity]);
}

// ✅ GOOD - Just calculate during render
function Example({ price, quantity }) {
  const total = price * quantity; // No effect needed!
}
```

### ❌ Don't use for event handlers

```jsx
// ❌ BAD
function SearchBox() {
  useEffect(() => {
    // Don't do this!
  }, []);
  
  return <button onClick={handleClick}>Search</button>;
}

// ✅ GOOD - Use event handler
function SearchBox() {
  const handleClick = () => {
    // Handle click logic here
  };
  
  return <button onClick={handleClick}>Search</button>;
}
```

## Key Takeaways 💡

1. **useEffect runs AFTER render** - UI updates first
2. **Always specify dependencies** - Empty `[]` or list of values
3. **Return cleanup function** - For timers, subscriptions, listeners
4. **One effect per concern** - Split into multiple effects
5. **Runs on client only** - Not during server-side rendering
6. **Strict Mode runs twice** - In development to test cleanup
7. **Use for side effects only** - Fetching, subscriptions, manual DOM updates
8. **Not for calculations** - Just compute during render instead
