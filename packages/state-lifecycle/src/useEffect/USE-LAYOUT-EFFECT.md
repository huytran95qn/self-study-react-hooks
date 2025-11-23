# useLayoutEffect Hook

## What is useLayoutEffect?

`useLayoutEffect` is a React Hook that works **exactly like useEffect**, but fires **synchronously after all DOM mutations and before the browser paints the screen**.

**Key Difference from useEffect:**
- `useEffect`: Runs **after** browser paint (asynchronous)
- `useLayoutEffect`: Runs **before** browser paint (synchronous)

**Use it when:** You need to measure or mutate the DOM and want to avoid visual flickering.

## Syntax

```jsx
useLayoutEffect(setup, dependencies?)
```

## When to Use useLayoutEffect?

| Use Case | Hook to Use |
|----------|-------------|
| Fetching data | `useEffect` ✅ |
| Setting up subscriptions | `useEffect` ✅ |
| Event listeners | `useEffect` ✅ |
| Analytics tracking | `useEffect` ✅ |
| **Measuring DOM elements** | `useLayoutEffect` ✅ |
| **Positioning tooltips/popovers** | `useLayoutEffect` ✅ |
| **Preventing visual flicker** | `useLayoutEffect` ✅ |
| **Synchronizing with animations** | `useLayoutEffect` ✅ |

## Visual Timeline

### useEffect (Asynchronous)
```
Render → Paint Screen → useEffect runs
User might see flicker if DOM changes
```

### useLayoutEffect (Synchronous)
```
Render → useLayoutEffect runs → Paint Screen
No flicker! Changes applied before user sees anything
```

## Examples

### Example 1: Measuring DOM Elements

```jsx
function Tooltip({ children }) {
  const tooltipRef = useRef(null);
  const [tooltipHeight, setTooltipHeight] = useState(0);
  
  useLayoutEffect(() => {
    // Measure the tooltip's height BEFORE browser paints
    const height = tooltipRef.current.getBoundingClientRect().height;
    setTooltipHeight(height);
  }, []); // Runs once after mount
  
  return (
    <div 
      ref={tooltipRef}
      style={{ 
        position: 'absolute',
        top: -tooltipHeight // Position above element
      }}
    >
      {children}
    </div>
  );
}
```

**Why useLayoutEffect?** We measure and position before the browser paints, preventing the tooltip from appearing in the wrong position even for a frame.

### Example 2: Positioning Popovers

```jsx
function Popover({ targetRef, children }) {
  const popoverRef = useRef(null);
  const [position, setPosition] = useState({ top: 0, left: 0 });
  
  useLayoutEffect(() => {
    if (!targetRef.current || !popoverRef.current) return;
    
    // Get target position
    const targetRect = targetRef.current.getBoundingClientRect();
    const popoverRect = popoverRef.current.getBoundingClientRect();
    
    // Calculate position (below target, centered)
    const top = targetRect.bottom + window.scrollY;
    const left = targetRect.left + (targetRect.width - popoverRect.width) / 2;
    
    setPosition({ top, left });
  }, [targetRef]); // Recalculate if target changes
  
  return (
    <div
      ref={popoverRef}
      style={{
        position: 'absolute',
        top: position.top,
        left: position.left
      }}
    >
      {children}
    </div>
  );
}
```

**Benefit:** Popover appears in correct position immediately, no jumping around.

### Example 3: Preventing Scroll Jump

```jsx
function ChatMessages({ messages }) {
  const listRef = useRef(null);
  const [isAtBottom, setIsAtBottom] = useState(true);
  
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    
    // Check if user was at bottom before new messages
    if (isAtBottom) {
      // Scroll to bottom BEFORE paint to prevent jump
      list.scrollTop = list.scrollHeight;
    }
  }, [messages, isAtBottom]); // When messages change
  
  const handleScroll = () => {
    const list = listRef.current;
    const isBottom = list.scrollHeight - list.scrollTop === list.clientHeight;
    setIsAtBottom(isBottom);
  };
  
  return (
    <div ref={listRef} onScroll={handleScroll}>
      {messages.map(msg => (
        <div key={msg.id}>{msg.text}</div>
      ))}
    </div>
  );
}
```

**Why useLayoutEffect?** Scrolling happens before paint, so users don't see the list jump.

### Example 4: Animating Elements

```jsx
function AnimatedList({ items }) {
  const listRef = useRef(null);
  const [heights, setHeights] = useState({});
  
  useLayoutEffect(() => {
    if (!listRef.current) return;
    
    // Measure all item heights BEFORE animating
    const newHeights = {};
    const children = listRef.current.children;
    
    for (let i = 0; i < children.length; i++) {
      newHeights[i] = children[i].getBoundingClientRect().height;
    }
    
    setHeights(newHeights);
  }, [items]); // Remeasure when items change
  
  return (
    <div ref={listRef}>
      {items.map((item, index) => (
        <div
          key={item.id}
          style={{
            height: heights[index] || 'auto',
            transition: 'height 0.3s'
          }}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
}
```

### Example 5: Focus Management

```jsx
function Modal({ isOpen, onClose }) {
  const modalRef = useRef(null);
  const previousFocusRef = useRef(null);
  
  useLayoutEffect(() => {
    if (isOpen) {
      // Store currently focused element
      previousFocusRef.current = document.activeElement;
      
      // Focus modal immediately (before paint)
      modalRef.current?.focus();
    }
    
    return () => {
      // Restore focus when modal closes
      previousFocusRef.current?.focus();
    };
  }, [isOpen]);
  
  if (!isOpen) return null;
  
  return (
    <div
      ref={modalRef}
      tabIndex={-1}
      role="dialog"
    >
      <h2>Modal Title</h2>
      <button onClick={onClose}>Close</button>
    </div>
  );
}
```

**Why useLayoutEffect?** Focus changes happen before the user sees the modal, preventing any focus ring flicker.

### Example 6: Synchronizing Scroll Positions

```jsx
function SyncedScrolls() {
  const leftRef = useRef(null);
  const rightRef = useRef(null);
  
  useLayoutEffect(() => {
    const handleLeftScroll = () => {
      if (rightRef.current) {
        rightRef.current.scrollTop = leftRef.current.scrollTop;
      }
    };
    
    const leftElement = leftRef.current;
    leftElement?.addEventListener('scroll', handleLeftScroll);
    
    return () => {
      leftElement?.removeEventListener('scroll', handleLeftScroll);
    };
  }, []);
  
  return (
    <div style={{ display: 'flex' }}>
      <div ref={leftRef} style={{ overflow: 'auto', height: 300 }}>
        {/* Left content */}
      </div>
      <div ref={rightRef} style={{ overflow: 'auto', height: 300 }}>
        {/* Right content */}
      </div>
    </div>
  );
}
```

### Example 7: Measuring Text Width

```jsx
function TruncateText({ text, maxWidth }) {
  const textRef = useRef(null);
  const [displayText, setDisplayText] = useState(text);
  
  useLayoutEffect(() => {
    if (!textRef.current) return;
    
    const element = textRef.current;
    let truncated = text;
    
    // Measure and truncate if needed BEFORE painting
    element.textContent = text;
    if (element.scrollWidth > maxWidth) {
      while (element.scrollWidth > maxWidth && truncated.length > 0) {
        truncated = truncated.slice(0, -1);
        element.textContent = truncated + '...';
      }
      setDisplayText(truncated + '...');
    }
  }, [text, maxWidth]);
  
  return (
    <span ref={textRef} style={{ maxWidth }}>
      {displayText}
    </span>
  );
}
```

### Example 8: DOM Mutation Before Paint

```jsx
function ColorTransition({ color }) {
  const divRef = useRef(null);
  
  useLayoutEffect(() => {
    const element = divRef.current;
    if (!element) return;
    
    // Apply transition class BEFORE paint
    element.classList.add('transitioning');
    element.style.backgroundColor = color;
    
    // Remove after transition
    const timer = setTimeout(() => {
      element.classList.remove('transitioning');
    }, 300);
    
    return () => clearTimeout(timer);
  }, [color]);
  
  return (
    <div
      ref={divRef}
      style={{
        width: 100,
        height: 100,
        transition: 'background-color 0.3s'
      }}
    />
  );
}
```

## Parameters

### `useLayoutEffect(setup, dependencies?)`

Same as `useEffect`:

#### 1. **setup** (required)
```jsx
() => {
  // Your effect logic (runs BEFORE paint)
  return () => {
    // Optional cleanup
  };
}
```
- Runs **synchronously** after all DOM mutations
- Runs **before** browser paints
- Can return a cleanup function

#### 2. **dependencies** (optional but recommended)
```jsx
[dep1, dep2, dep3]
```
- Array of reactive values
- Effect re-runs when dependencies change
- Empty `[]` = runs once after mount
- Omit = runs after every render (usually wrong!)

## useLayoutEffect vs useEffect

### When to Use Each

```jsx
// ❌ WRONG - Causes flicker
function TooltipBad({ text }) {
  const [position, setPosition] = useState({ top: 0, left: 0 });
  
  useEffect(() => {
    // Runs AFTER paint - user sees tooltip jump!
    const pos = calculatePosition();
    setPosition(pos);
  }, []);
  
  return <div style={{ position: 'absolute', ...position }}>{text}</div>;
}

// ✅ CORRECT - No flicker
function TooltipGood({ text }) {
  const [position, setPosition] = useState({ top: 0, left: 0 });
  
  useLayoutEffect(() => {
    // Runs BEFORE paint - position set before user sees anything
    const pos = calculatePosition();
    setPosition(pos);
  }, []);
  
  return <div style={{ position: 'absolute', ...position }}>{text}</div>;
}
```

### Comparison Table

| Feature | useEffect | useLayoutEffect |
|---------|-----------|-----------------|
| **Timing** | After paint (async) | Before paint (sync) |
| **Blocks rendering** | No | Yes ⚠️ |
| **Use for** | Side effects, data fetching | DOM measurements, positioning |
| **Performance** | Better (non-blocking) | Can slow down render |
| **Visual flicker** | May occur | Prevented |
| **Server rendering** | Works | Warns (client-only) |

## Important Rules ⚠️

### Rule 1: Use useEffect by Default

```jsx
// ✅ START HERE - Use useEffect for most cases
useEffect(() => {
  fetchData().then(setData);
}, []);

// ⚠️ ONLY switch to useLayoutEffect if you see flicker
useLayoutEffect(() => {
  const rect = element.getBoundingClientRect();
  setPosition(rect);
}, []);
```

**Why?** `useLayoutEffect` blocks rendering and can hurt performance. Only use it when necessary.

### Rule 2: Server Rendering Warning

```jsx
// ⚠️ Warning in server-side rendering
useLayoutEffect(() => {
  // This code only runs on client
}, []);

// ✅ Solution: Use useEffect or conditional check
useEffect(() => {
  if (typeof window !== 'undefined') {
    // Client-side only code
  }
}, []);
```

**Why?** `useLayoutEffect` doesn't run during server rendering, and React will warn you.

### Rule 3: Don't Block for Too Long

```jsx
// ❌ WRONG - Expensive computation blocks paint
useLayoutEffect(() => {
  for (let i = 0; i < 1000000; i++) {
    // Heavy computation
  }
}, []);

// ✅ CORRECT - Move to useEffect or Web Worker
useEffect(() => {
  // Expensive work in background
  const result = expensiveComputation();
  setState(result);
}, []);
```

### Rule 4: Same Hook Rules Apply

```jsx
// ✅ CORRECT - Top level
function MyComponent() {
  useLayoutEffect(() => { }, []);
}

// ❌ WRONG - Inside condition
function MyComponent() {
  if (condition) {
    useLayoutEffect(() => { }, []); // Never!
  }
}

// ❌ WRONG - Inside loop
for (let i = 0; i < 10; i++) {
  useLayoutEffect(() => { }, []); // Never!
}
```

## Common Patterns

### Pattern 1: Measure Then Render

```jsx
function Component() {
  const [size, setSize] = useState(null);
  const ref = useRef(null);
  
  useLayoutEffect(() => {
    // Measure
    const rect = ref.current.getBoundingClientRect();
    setSize({ width: rect.width, height: rect.height });
  }, []);
  
  // Use size for rendering
  return <div ref={ref}>Content</div>;
}
```

### Pattern 2: Conditional useLayoutEffect

```jsx
function Component({ needsSync }) {
  useLayoutEffect(() => {
    if (needsSync) {
      // Only run when sync is needed
      syncDOMChanges();
    }
  }, [needsSync]);
}
```

### Pattern 3: Combining Both Hooks

```jsx
function Component() {
  // Layout effect for DOM mutations
  useLayoutEffect(() => {
    element.style.transform = 'scale(1)';
  }, []);
  
  // Regular effect for side effects
  useEffect(() => {
    fetchData().then(setData);
  }, []);
}
```

## Troubleshooting

### 1. My component feels slow

**Cause:** `useLayoutEffect` is blocking the browser paint.

```jsx
// ❌ Slow - blocks paint
useLayoutEffect(() => {
  expensiveCalculation();
}, []);

// ✅ Faster - doesn't block paint
useEffect(() => {
  expensiveCalculation();
}, []);
```

**Solution:** Only use `useLayoutEffect` when you actually need to prevent flicker. Use `useEffect` by default.

### 2. Warning: useLayoutEffect does nothing on the server

**Cause:** Server-side rendering doesn't support `useLayoutEffect`.

```jsx
// ✅ Solution 1: Use useEffect instead
useEffect(() => {
  // Works on server and client
}, []);

// ✅ Solution 2: Suppress warning (if intentional)
const useIsomorphicLayoutEffect = 
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

useIsomorphicLayoutEffect(() => {
  // Your code
}, []);
```

### 3. Still seeing flicker even with useLayoutEffect

**Cause:** State update triggers another render.

```jsx
// ❌ Two renders = possible flicker
useLayoutEffect(() => {
  const pos = calculate();
  setPosition(pos); // Triggers another render
}, []);

// ✅ Better - use CSS or refs instead
useLayoutEffect(() => {
  ref.current.style.top = calculate();
  // No state update = no re-render
}, []);
```

### 4. Component not updating as expected

**Cause:** Missing dependencies.

```jsx
// ❌ Missing dependency
useLayoutEffect(() => {
  element.style.width = width; // Uses 'width'
}, []); // Should include 'width'

// ✅ Include all dependencies
useLayoutEffect(() => {
  element.style.width = width;
}, [width]);
```

## Performance Considerations

### ⚠️ Performance Impact

```jsx
// Slower render (blocks paint)
useLayoutEffect(() => {
  measureAndPosition();
}, []);

// Faster render (async)
useEffect(() => {
  measureAndPosition();
}, []);
```

**Rule of thumb:**
1. Start with `useEffect`
2. Only switch to `useLayoutEffect` if you notice flicker
3. Measure the impact on performance

### Optimization Tips

```jsx
// ✅ Minimize work in useLayoutEffect
useLayoutEffect(() => {
  // Only do essential DOM measurements
  const height = ref.current.clientHeight;
  setHeight(height);
  
  // Move heavy computation to useEffect
}, []);

useEffect(() => {
  // Heavy computations here
  processData(height);
}, [height]);
```

## Real-World Use Cases

### 1. Dropdown Menu Positioning
```jsx
// Ensure dropdown appears in viewport
useLayoutEffect(() => {
  const rect = dropdownRef.current.getBoundingClientRect();
  const isOffScreen = rect.bottom > window.innerHeight;
  
  if (isOffScreen) {
    setDirection('up');
  }
}, [isOpen]);
```

### 2. Infinite Scroll
```jsx
// Maintain scroll position when prepending items
useLayoutEffect(() => {
  if (prependedCount > 0) {
    const newScrollTop = scrollRef.current.scrollTop + heightOfNewItems;
    scrollRef.current.scrollTop = newScrollTop;
  }
}, [items]);
```

### 3. Canvas Measurements
```jsx
// Size canvas to fit container
useLayoutEffect(() => {
  const canvas = canvasRef.current;
  const container = containerRef.current;
  
  canvas.width = container.clientWidth;
  canvas.height = container.clientHeight;
  redraw();
}, [containerSize]);
```

## Key Takeaways 💡

1. **Use `useEffect` by default** - Only switch to `useLayoutEffect` if needed
2. **Prevents visual flicker** - Runs before browser paints
3. **Blocks rendering** - Can impact performance if slow
4. **Same API as useEffect** - Just different timing
5. **Use for DOM measurements** - Positioning, sizing, focus management
6. **Server rendering warning** - Only runs on client
7. **Synchronous execution** - Code runs immediately after DOM updates
8. **Cleanup works the same** - Return function for cleanup logic