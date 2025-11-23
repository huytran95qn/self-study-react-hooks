# useMemo Hook

## What is useMemo?

`useMemo` is a React Hook that **caches (memoizes) the result of a calculation** between re-renders. It helps optimize performance by avoiding expensive recalculations when the dependencies haven't changed.

**Think of it as:** "Remember this calculated value, and only recalculate when necessary."

## Syntax

```jsx
const cachedValue = useMemo(() => calculateValue(), [dependencies]);
```

## The Problem Without useMemo

```jsx
function TodoList({ todos, filter }) {
  // ❌ This runs on EVERY render, even if todos/filter didn't change
  const filteredTodos = todos.filter(todo => {
    console.log('Filtering...'); // Logs on every render
    return todo.category === filter;
  });
  
  return <div>{filteredTodos.length} todos</div>;
}

// Every time parent re-renders (even for unrelated state changes),
// the filtering runs again unnecessarily!
```

## The Solution With useMemo

```jsx
function TodoList({ todos, filter }) {
  // ✅ Only recalculates when todos or filter changes
  const filteredTodos = useMemo(() => {
    console.log('Filtering...'); // Only logs when dependencies change
    return todos.filter(todo => todo.category === filter);
  }, [todos, filter]);
  
  return <div>{filteredTodos.length} todos</div>;
}

// Now filtering only happens when todos or filter actually changes!
```

## How useMemo Works

### The Mechanism

```
1st Render:
  → Calculate value
  → Store in cache (Fiber Node)
  → Return value

Subsequent Renders:
  → Check dependencies with Object.is()
  → If same: Return cached value ✅
  → If different: Recalculate & cache new value
```

**Under the Hood:**
- Uses **Closure** to capture dependencies
- Stores cached value in **Fiber Node** (React's internal structure)
- Performs **Shallow Comparison** using `Object.is()`

## When to Use useMemo?

### ✅ Use useMemo when:

1. **Expensive calculations**
```jsx
const expensiveResult = useMemo(() => {
  return heavyCalculation(largeDataset);
}, [largeDataset]);
```

2. **Preventing child re-renders** (with React.memo)
```jsx
const config = useMemo(() => ({
  color: theme.primary,
  size: 'large'
}), [theme.primary]);

return <ExpensiveChild config={config} />;
```

3. **Large list filtering/sorting**
```jsx
const sortedItems = useMemo(() => {
  return items.sort((a, b) => a.value - b.value);
}, [items]);
```

### ❌ Don't use useMemo when:

1. **Simple calculations**
```jsx
// ❌ Overkill
const sum = useMemo(() => a + b, [a, b]);

// ✅ Just calculate directly
const sum = a + b;
```

2. **Unstable dependencies** (always changing)
```jsx
// ❌ Recalculates every render anyway
const result = useMemo(() => calculate(), [new Object()]);
```

3. **Creating memory overhead**
```jsx
// ❌ Caching too many values wastes memory
const val1 = useMemo(() => a + 1, [a]);
const val2 = useMemo(() => b + 1, [b]);
const val3 = useMemo(() => c + 1, [c]);
// ... 50 more useMemo calls
```

## Examples

### Example 1: Expensive Calculation

```jsx
function PrimeNumberCalculator({ max }) {
  const primes = useMemo(() => {
    console.log('Calculating primes...');
    const result = [];
    
    for (let i = 2; i <= max; i++) {
      let isPrime = true;
      for (let j = 2; j < i; j++) {
        if (i % j === 0) {
          isPrime = false;
          break;
        }
      }
      if (isPrime) result.push(i);
    }
    
    return result;
  }, [max]); // Only recalculate when max changes
  
  return (
    <div>
      <p>Primes up to {max}: {primes.join(', ')}</p>
    </div>
  );
}
```

### Example 2: Filtering Large Lists

```jsx
function ProductList({ products, searchQuery, category }) {
  const filteredProducts = useMemo(() => {
    console.log('Filtering products...');
    
    return products.filter(product => {
      const matchesSearch = product.name
        .toLowerCase()
        .includes(searchQuery.toLowerCase());
      const matchesCategory = category === 'all' || product.category === category;
      
      return matchesSearch && matchesCategory;
    });
  }, [products, searchQuery, category]);
  
  return (
    <div>
      <p>Found {filteredProducts.length} products</p>
      {filteredProducts.map(product => (
        <div key={product.id}>{product.name}</div>
      ))}
    </div>
  );
}
```

### Example 3: Sorting

```jsx
function SortedTable({ data, sortBy, sortDirection }) {
  const sortedData = useMemo(() => {
    console.log('Sorting data...');
    
    return [...data].sort((a, b) => {
      const aVal = a[sortBy];
      const bVal = b[sortBy];
      
      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
  }, [data, sortBy, sortDirection]);
  
  return (
    <table>
      <tbody>
        {sortedData.map(row => (
          <tr key={row.id}>
            <td>{row.name}</td>
            <td>{row.value}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

### Example 4: Preventing Child Re-renders (Referential Equality)

```jsx
// Child component wrapped with React.memo
const ExpensiveChild = React.memo(({ config }) => {
  console.log('Child rendering...');
  return <div style={config}>Heavy component</div>;
});

// ❌ Without useMemo - Child re-renders unnecessarily
function ParentBad() {
  const [count, setCount] = useState(0);
  const [dark, setDark] = useState(false);
  
  // New object created every render - different reference!
  const config = {
    background: dark ? 'black' : 'white',
    color: dark ? 'white' : 'black'
  };
  
  return (
    <div>
      <ExpensiveChild config={config} /> {/* Re-renders on every count change! */}
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
      <button onClick={() => setDark(!dark)}>Toggle Theme</button>
    </div>
  );
}

// ✅ With useMemo - Child only re-renders when config actually changes
function ParentGood() {
  const [count, setCount] = useState(0);
  const [dark, setDark] = useState(false);
  
  // Same object reference when dark doesn't change
  const config = useMemo(() => ({
    background: dark ? 'black' : 'white',
    color: dark ? 'white' : 'black'
  }), [dark]);
  
  return (
    <div>
      <ExpensiveChild config={config} /> {/* Only re-renders when dark changes */}
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
      <button onClick={() => setDark(!dark)}>Toggle Theme</button>
    </div>
  );
}
```

### Example 5: Derived State

```jsx
function ShoppingCart({ items }) {
  const cartSummary = useMemo(() => {
    console.log('Calculating cart summary...');
    
    return {
      total: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      avgPrice: items.length > 0 
        ? items.reduce((sum, item) => sum + item.price, 0) / items.length 
        : 0
    };
  }, [items]);
  
  return (
    <div>
      <p>Items: {cartSummary.itemCount}</p>
      <p>Total: ${cartSummary.total.toFixed(2)}</p>
      <p>Avg Price: ${cartSummary.avgPrice.toFixed(2)}</p>
    </div>
  );
}
```

### Example 6: Complex Data Transformation

```jsx
function DataDashboard({ rawData }) {
  const processedData = useMemo(() => {
    console.log('Processing data...');
    
    // Group by category
    const grouped = rawData.reduce((acc, item) => {
      if (!acc[item.category]) {
        acc[item.category] = [];
      }
      acc[item.category].push(item);
      return acc;
    }, {});
    
    // Calculate statistics per category
    return Object.entries(grouped).map(([category, items]) => ({
      category,
      count: items.length,
      total: items.reduce((sum, item) => sum + item.value, 0),
      average: items.reduce((sum, item) => sum + item.value, 0) / items.length
    }));
  }, [rawData]);
  
  return (
    <div>
      {processedData.map(cat => (
        <div key={cat.category}>
          <h3>{cat.category}</h3>
          <p>Count: {cat.count}</p>
          <p>Total: {cat.total}</p>
          <p>Average: {cat.average.toFixed(2)}</p>
        </div>
      ))}
    </div>
  );
}
```

### Example 7: Regex Pattern

```jsx
function EmailValidator({ email }) {
  const isValid = useMemo(() => {
    console.log('Validating email...');
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }, [email]);
  
  return (
    <div>
      <input value={email} />
      <span style={{ color: isValid ? 'green' : 'red' }}>
        {isValid ? '✓ Valid' : '✗ Invalid'}
      </span>
    </div>
  );
}
```

### Example 8: Combined with Other Hooks

```jsx
function SearchResults({ query }) {
  const [results, setResults] = useState([]);
  
  // Memoize the debounced query
  const debouncedQuery = useMemo(() => {
    // This would typically use a debounce utility
    return query.trim().toLowerCase();
  }, [query]);
  
  useEffect(() => {
    if (debouncedQuery) {
      fetchResults(debouncedQuery).then(setResults);
    }
  }, [debouncedQuery]);
  
  const filteredResults = useMemo(() => {
    return results.filter(result => result.score > 0.5);
  }, [results]);
  
  return (
    <div>
      {filteredResults.map(result => (
        <div key={result.id}>{result.title}</div>
      ))}
    </div>
  );
}
```

## Parameters

### `useMemo(calculateValue, dependencies)`

#### 1. **calculateValue** (required)
```jsx
() => {
  // Your calculation
  return result;
}
```
- Function that returns the value to cache
- Takes no arguments
- Should be a pure function (no side effects)
- Runs during rendering

#### 2. **dependencies** (required)
```jsx
[dep1, dep2, dep3]
```
- Array of all reactive values used in the calculation
- React compares with `Object.is()`
- Recalculates if any dependency changes
- Empty `[]` = calculates only once on mount

## Returns

Returns the **cached result** of calling `calculateValue`:
- On first render: calls the function and caches result
- On subsequent renders: returns cached value if dependencies unchanged
- Recalculates only when dependencies change

## Important Rules ⚠️

### Rule 1: Don't Overuse

```jsx
// ❌ UNNECESSARY - Simple calculation
const sum = useMemo(() => a + b, [a, b]);

// ✅ BETTER - Just calculate
const sum = a + b;
```

**When NOT to use:**
- Calculations that take < 1ms
- Simple arithmetic or string operations
- Creating variables that don't cause re-renders

### Rule 2: Dependencies Must Be Stable

```jsx
// ❌ BAD - Object recreated every render
function Component() {
  const options = { key: 'value' }; // New object each time
  
  const result = useMemo(() => {
    return calculate(options);
  }, [options]); // Recalculates every render!
}

// ✅ GOOD - Stable dependencies
function Component() {
  const result = useMemo(() => {
    const options = { key: 'value' }; // Created inside
    return calculate(options);
  }, []); // Stable
}
```

### Rule 3: Must Be Pure Function

```jsx
// ❌ WRONG - Side effects
const value = useMemo(() => {
  console.log('Calculating...'); // Side effect
  fetchData(); // Side effect
  return result;
}, []);

// ✅ CORRECT - Pure calculation
const value = useMemo(() => {
  return expensiveCalculation(data);
}, [data]);
```

### Rule 4: Call at Top Level

```jsx
// ✅ CORRECT
function Component() {
  const value = useMemo(() => calculate(), []);
}

// ❌ WRONG - Inside condition
function Component() {
  if (condition) {
    const value = useMemo(() => calculate(), []);
  }
}

// ❌ WRONG - Inside loop
function Component() {
  items.map(() => {
    const value = useMemo(() => calculate(), []);
  });
}
```

## Performance Considerations

### Memory vs CPU Trade-off

```jsx
// useMemo adds memory overhead
const cached = useMemo(() => {
  return expensiveCalc(); // CPU saved
}, []); // Memory used to store result
```

**Consider:**
- **Memory cost**: Storing cached values
- **CPU cost**: Running calculations
- **Break-even point**: Only worth it for expensive operations

### Measuring Performance

```jsx
function Component() {
  // Measure without useMemo
  console.time('calculation');
  const result = expensiveCalculation();
  console.timeEnd('calculation');
  
  // If it logs > 5-10ms, consider useMemo
}
```

## Common Patterns

### Pattern 1: Complex Object Creation

```jsx
const complexObject = useMemo(() => ({
  user: processUser(userData),
  settings: processSettings(settingsData),
  permissions: calculatePermissions(roles)
}), [userData, settingsData, roles]);
```

### Pattern 2: Filtered & Sorted Lists

```jsx
const processedList = useMemo(() => {
  return items
    .filter(item => item.active)
    .sort((a, b) => a.priority - b.priority)
    .map(item => ({ ...item, formatted: formatItem(item) }));
}, [items]);
```

### Pattern 3: Conditional Memoization

```jsx
const result = useMemo(() => {
  if (!shouldCalculate) return null;
  return expensiveCalculation(data);
}, [shouldCalculate, data]);
```

## useMemo vs useCallback

| Feature | useMemo | useCallback |
|---------|---------|-------------|
| **Returns** | Any value | Function |
| **Usage** | Memoize calculation result | Memoize function itself |
| **Syntax** | `useMemo(() => value, deps)` | `useCallback(fn, deps)` |

```jsx
// useMemo - memoizes the RESULT
const doubleCount = useMemo(() => count * 2, [count]);

// useCallback - memoizes the FUNCTION
const handleClick = useCallback(() => {
  console.log(count);
}, [count]);

// These are equivalent:
const fn1 = useMemo(() => () => doSomething(), []);
const fn2 = useCallback(() => doSomething(), []);
```

## Debugging useMemo

### Check if it's actually helping

```jsx
function Component() {
  console.log('Component render');
  
  const value = useMemo(() => {
    console.log('useMemo calculation'); // Should log less than Component render
    return calculate();
  }, [deps]);
  
  return <div>{value}</div>;
}
```

### React DevTools Profiler

1. Open React DevTools
2. Go to Profiler tab
3. Record a session
4. Check render times with/without useMemo

## Key Takeaways 💡

1. **Optimize calculations** - Cache expensive operations
2. **Referential equality** - Prevent unnecessary child re-renders
3. **Don't overuse** - Simple calculations don't need it
4. **Stable dependencies** - Avoid objects/functions recreated every render
5. **Memory trade-off** - Caching uses memory
6. **Pure functions only** - No side effects in calculation
7. **Measure first** - Profile before optimizing
8. **Use with React.memo** - Maximum benefit when preventing re-renders

## Summary

**Use `useMemo()` when:**
- Expensive calculations (> 5-10ms)
- Preventing child re-renders with React.memo
- Large list filtering/sorting/transformation
- Complex derived state

**Don't use `useMemo()` for:**
- Simple arithmetic (`a + b`)
- One-time calculations
- Values that don't impact re-renders
- When dependencies always change

**Remember:** Premature optimization is the root of all evil. Measure first, optimize later!