# useInsertionEffect Hook

## What is useInsertionEffect?

`useInsertionEffect` is a specialized React Hook designed **specifically for CSS-in-JS libraries**. It fires **before any DOM mutations**, allowing you to inject styles into the DOM before the browser reads layout.

**⚠️ Important:** This is a **very specialized hook**. Most applications will never need it. Only use it if you're building a CSS-in-JS library.

## Syntax

```jsx
useInsertionEffect(setup, dependencies?)
```

## Hook Execution Order

Understanding when each effect hook runs:

```
1. useInsertionEffect  ← Inject styles (EARLIEST)
2. useLayoutEffect     ← Read layout, apply changes
3. Browser paints      ← User sees the screen
4. useEffect           ← Side effects (LATEST)
```

### Visual Timeline

```
Component Render
    ↓
useInsertionEffect runs    ← Insert <style> tags
    ↓
DOM mutations applied
    ↓
useLayoutEffect runs       ← Read layout
    ↓
Browser paints screen
    ↓
useEffect runs             ← Async side effects
```

## Why useInsertionEffect Exists?

### The Problem It Solves

```jsx
// ❌ Problem with useLayoutEffect for styles
function MyComponent() {
  useLayoutEffect(() => {
    // By now, React has already mutated the DOM
    // Browser might read wrong styles!
    document.head.appendChild(styleElement);
  }, []);
}

// ✅ Solution with useInsertionEffect
function MyComponent() {
  useInsertionEffect(() => {
    // Styles injected BEFORE DOM mutations
    // Browser reads correct styles immediately
    document.head.appendChild(styleElement);
  }, []);
}
```

**Key Issue:** If you inject styles too late, the browser might:
1. Read element styles (causing reflow)
2. Then see new styles
3. Trigger another reflow (performance hit)

## Who Should Use This?

### ✅ Use useInsertionEffect if:
- You're building a CSS-in-JS library (like styled-components, emotion)
- You need to inject `<style>` tags dynamically
- You're managing global styles that must load before layout

### ❌ Don't use useInsertionEffect if:
- You're building a regular application
- You're handling event listeners
- You're fetching data
- You're doing regular side effects
- You're working with refs

**For regular apps:** Use `useEffect` or `useLayoutEffect` instead.

## Examples

### Example 1: CSS-in-JS Library (Basic)

```jsx
// This is what a CSS-in-JS library might do internally
let isInserted = new Set();

function useCSS(rule) {
  useInsertionEffect(() => {
    // Only insert once per rule
    if (isInserted.has(rule)) return;
    
    isInserted.add(rule);
    
    // Create and inject style element
    const style = document.createElement('style');
    style.textContent = rule;
    document.head.appendChild(style);
    
    return () => {
      // Cleanup: remove style on unmount
      document.head.removeChild(style);
      isInserted.delete(rule);
    };
  }, [rule]);
}

// Usage in component
function MyComponent() {
  useCSS('.my-class { color: red; }');
  return <div className="my-class">Styled Text</div>;
}
```

### Example 2: Dynamic Style Injection

```jsx
function useDynamicStyle(className, styles) {
  useInsertionEffect(() => {
    const styleId = `dynamic-${className}`;
    
    // Check if style already exists
    let styleElement = document.getElementById(styleId);
    
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = styleId;
      document.head.appendChild(styleElement);
    }
    
    // Generate CSS from styles object
    const css = `
      .${className} {
        ${Object.entries(styles)
          .map(([key, value]) => `${key}: ${value};`)
          .join('\n')}
      }
    `;
    
    styleElement.textContent = css;
    
    return () => {
      styleElement?.remove();
    };
  }, [className, styles]);
}

// Usage
function StyledButton() {
  useDynamicStyle('custom-btn', {
    'background-color': 'blue',
    'color': 'white',
    'padding': '10px 20px'
  });
  
  return <button className="custom-btn">Click Me</button>;
}
```

### Example 3: Theme Provider (CSS-in-JS)

```jsx
// Simplified theme system
const styleCache = new Map();

function useThemeStyles(theme) {
  useInsertionEffect(() => {
    const themeKey = JSON.stringify(theme);
    
    if (styleCache.has(themeKey)) return;
    
    // Generate theme CSS
    const css = `
      :root {
        --primary-color: ${theme.primaryColor};
        --secondary-color: ${theme.secondaryColor};
        --font-family: ${theme.fontFamily};
      }
    `;
    
    const style = document.createElement('style');
    style.setAttribute('data-theme', themeKey);
    style.textContent = css;
    document.head.appendChild(style);
    
    styleCache.set(themeKey, style);
    
    return () => {
      style.remove();
      styleCache.delete(themeKey);
    };
  }, [theme]);
}

// Usage
function App() {
  const theme = {
    primaryColor: '#007bff',
    secondaryColor: '#6c757d',
    fontFamily: 'Arial, sans-serif'
  };
  
  useThemeStyles(theme);
  
  return <div>Themed App</div>;
}
```

### Example 4: Critical CSS Injection

```jsx
// For critical styles that must load immediately
function useCriticalCSS(criticalStyles) {
  useInsertionEffect(() => {
    const styleId = 'critical-css';
    
    // Remove old critical styles if they exist
    const oldStyle = document.getElementById(styleId);
    if (oldStyle) {
      oldStyle.remove();
    }
    
    // Insert new critical styles
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = criticalStyles;
    
    // Insert at the beginning of head for highest priority
    document.head.insertBefore(style, document.head.firstChild);
    
    return () => {
      style.remove();
    };
  }, [criticalStyles]);
}

// Usage
function Layout() {
  useCriticalCSS(`
    * { box-sizing: border-box; }
    body { margin: 0; padding: 0; }
    .container { max-width: 1200px; margin: 0 auto; }
  `);
  
  return <div className="container">Content</div>;
}
```

### Example 5: Scoped Styles Generator

```jsx
function useScopedStyles(componentId, styles) {
  useInsertionEffect(() => {
    const styleId = `scoped-${componentId}`;
    
    const style = document.createElement('style');
    style.id = styleId;
    style.setAttribute('data-component', componentId);
    
    // Generate scoped CSS
    const scopedCSS = `
      [data-component-id="${componentId}"] {
        ${styles}
      }
    `;
    
    style.textContent = scopedCSS;
    document.head.appendChild(style);
    
    return () => {
      style.remove();
    };
  }, [componentId, styles]);
  
  return { 'data-component-id': componentId };
}

// Usage
function Card() {
  const scopedProps = useScopedStyles('card-123', `
    padding: 20px;
    border: 1px solid #ddd;
    border-radius: 8px;
  `);
  
  return <div {...scopedProps}>Card Content</div>;
}
```

### Example 6: CSS Variables Manager

```jsx
function useCSSVariables(variables) {
  useInsertionEffect(() => {
    const varId = 'css-variables';
    let styleElement = document.getElementById(varId);
    
    if (!styleElement) {
      styleElement = document.createElement('style');
      styleElement.id = varId;
      document.head.appendChild(styleElement);
    }
    
    // Convert object to CSS variables
    const cssVars = Object.entries(variables)
      .map(([key, value]) => `--${key}: ${value};`)
      .join('\n');
    
    styleElement.textContent = `:root { ${cssVars} }`;
    
    // No cleanup - we want variables to persist
  }, [variables]);
}

// Usage
function ThemedApp() {
  useCSSVariables({
    'primary': '#3490dc',
    'secondary': '#ffed4e',
    'danger': '#e3342f'
  });
  
  return (
    <div style={{ color: 'var(--primary)' }}>
      Themed Content
    </div>
  );
}
```

### Example 7: Keyframe Animation Injection

```jsx
function useKeyframes(animationName, keyframes) {
  useInsertionEffect(() => {
    const styleId = `keyframes-${animationName}`;
    
    if (document.getElementById(styleId)) return;
    
    const style = document.createElement('style');
    style.id = styleId;
    style.textContent = `
      @keyframes ${animationName} {
        ${keyframes}
      }
    `;
    
    document.head.appendChild(style);
    
    return () => {
      style.remove();
    };
  }, [animationName, keyframes]);
  
  return animationName;
}

// Usage
function AnimatedBox() {
  const animation = useKeyframes('fadeIn', `
    0% { opacity: 0; transform: translateY(-10px); }
    100% { opacity: 1; transform: translateY(0); }
  `);
  
  return (
    <div style={{ animation: `${animation} 0.3s ease-in` }}>
      Animated Content
    </div>
  );
}
```

### Example 8: Runtime Style Sheet Manager

```jsx
class StyleSheet {
  constructor() {
    this.styles = new Map();
  }
  
  insert(id, css) {
    if (this.styles.has(id)) return;
    
    const style = document.createElement('style');
    style.setAttribute('data-style-id', id);
    style.textContent = css;
    document.head.appendChild(style);
    
    this.styles.set(id, style);
  }
  
  remove(id) {
    const style = this.styles.get(id);
    if (style) {
      style.remove();
      this.styles.delete(id);
    }
  }
}

const globalStyleSheet = new StyleSheet();

function useStyleSheet(id, css) {
  useInsertionEffect(() => {
    globalStyleSheet.insert(id, css);
    
    return () => {
      globalStyleSheet.remove(id);
    };
  }, [id, css]);
}

// Usage
function Component() {
  useStyleSheet('component-styles', `
    .my-component {
      background: linear-gradient(to right, #667eea, #764ba2);
      padding: 2rem;
    }
  `);
  
  return <div className="my-component">Gradient Box</div>;
}
```

## Parameters

### `useInsertionEffect(setup, dependencies?)`

#### 1. **setup** (required)
```jsx
() => {
  // Insert styles BEFORE DOM mutations
  document.head.appendChild(styleElement);
  
  return () => {
    // Cleanup when effect re-runs or unmounts
    document.head.removeChild(styleElement);
  };
}
```
- Runs **before** any DOM mutations
- Runs **before** `useLayoutEffect`
- Should primarily inject `<style>` tags
- Can return cleanup function

#### 2. **dependencies** (optional but recommended)
```jsx
[dep1, dep2, dep3]
```
- Array of reactive values
- Effect re-runs when dependencies change
- Empty `[]` = runs once after mount
- Omit = runs after every render

## Comparison of Effect Hooks

| Feature | useInsertionEffect | useLayoutEffect | useEffect |
|---------|-------------------|-----------------|-----------|
| **Timing** | Before DOM mutations | After DOM mutations, before paint | After paint |
| **Can read DOM** | ❌ No (too early) | ✅ Yes | ✅ Yes |
| **Can mutate DOM** | ⚠️ Limited (styles only) | ✅ Yes | ✅ Yes |
| **Blocks render** | ⚠️ Yes | ⚠️ Yes | ❌ No |
| **Primary use** | Inject `<style>` tags | Measure/mutate DOM | Side effects |
| **Access refs** | ❌ Not yet available | ✅ Available | ✅ Available |
| **Common use case** | CSS-in-JS libraries | Tooltips, animations | Data fetching |

## Important Rules ⚠️

### Rule 1: Don't Use for Regular Side Effects

```jsx
// ❌ WRONG - Use useEffect instead
useInsertionEffect(() => {
  fetchData().then(setData);
}, []);

// ❌ WRONG - Use useLayoutEffect instead
useInsertionEffect(() => {
  const rect = element.getBoundingClientRect();
  setPosition(rect);
}, []);

// ✅ CORRECT - Only for style injection
useInsertionEffect(() => {
  const style = document.createElement('style');
  style.textContent = '.my-class { color: red; }';
  document.head.appendChild(style);
  
  return () => style.remove();
}, []);
```

### Rule 2: Refs Are Not Available Yet

```jsx
// ❌ WRONG - Refs not populated yet
function Component() {
  const ref = useRef();
  
  useInsertionEffect(() => {
    console.log(ref.current); // undefined!
  }, []);
  
  return <div ref={ref}>Content</div>;
}

// ✅ CORRECT - Use useLayoutEffect for refs
function Component() {
  const ref = useRef();
  
  useLayoutEffect(() => {
    console.log(ref.current); // Works!
  }, []);
  
  return <div ref={ref}>Content</div>;
}
```

### Rule 3: Limit to Style Operations

```jsx
// ✅ GOOD - Injecting styles
useInsertionEffect(() => {
  injectStyles();
}, []);

// ⚠️ RISKY - DOM manipulation
useInsertionEffect(() => {
  element.classList.add('active'); // Might not work as expected
}, []);

// ❌ BAD - Non-style operations
useInsertionEffect(() => {
  trackAnalytics(); // Use useEffect
  subscribeToEvents(); // Use useEffect
  fetchData(); // Use useEffect
}, []);
```

### Rule 4: Consider Performance Impact

```jsx
// ⚠️ HEAVY - Blocks rendering
useInsertionEffect(() => {
  // Generating lots of CSS
  for (let i = 0; i < 1000; i++) {
    injectStyle(i);
  }
}, []);

// ✅ BETTER - Batch operations
useInsertionEffect(() => {
  const allStyles = generateBatchStyles();
  injectOnce(allStyles);
}, []);
```

## Common Patterns

### Pattern 1: Style Cache

```jsx
const styleCache = new Map();

function useStyledComponent(css) {
  useInsertionEffect(() => {
    const hash = generateHash(css);
    
    if (styleCache.has(hash)) {
      return; // Already injected
    }
    
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);
    styleCache.set(hash, style);
    
    return () => {
      style.remove();
      styleCache.delete(hash);
    };
  }, [css]);
}
```

### Pattern 2: Conditional Style Injection

```jsx
function useConditionalStyles(condition, styles) {
  useInsertionEffect(() => {
    if (!condition) return;
    
    const style = document.createElement('style');
    style.textContent = styles;
    document.head.appendChild(style);
    
    return () => style.remove();
  }, [condition, styles]);
}
```

### Pattern 3: Style Priority Management

```jsx
function usePriorityStyles(priority, css) {
  useInsertionEffect(() => {
    const style = document.createElement('style');
    style.setAttribute('data-priority', priority);
    style.textContent = css;
    
    // Insert based on priority
    const existingStyles = [...document.head.querySelectorAll('style[data-priority]')];
    const insertBefore = existingStyles.find(s => 
      parseInt(s.getAttribute('data-priority')) > priority
    );
    
    if (insertBefore) {
      document.head.insertBefore(style, insertBefore);
    } else {
      document.head.appendChild(style);
    }
    
    return () => style.remove();
  }, [priority, css]);
}
```

## When NOT to Use

### ❌ Regular App Development

```jsx
// Don't use for regular apps
function MyApp() {
  // ❌ Wrong
  useInsertionEffect(() => {
    console.log('App mounted');
  }, []);
  
  // ✅ Use this instead
  useEffect(() => {
    console.log('App mounted');
  }, []);
}
```

### ❌ Component Styling (Use CSS Modules Instead)

```jsx
// ❌ Overkill
function Button() {
  useInsertionEffect(() => {
    injectButtonStyles();
  }, []);
}

// ✅ Better alternatives
import styles from './Button.module.css';

function Button() {
  return <button className={styles.button}>Click</button>;
}
```

## Real-World Example: Mini CSS-in-JS Library

```jsx
// Simplified styled-components-like library
let styleId = 0;
const styleMap = new Map();

function styled(tag, styles) {
  return function StyledComponent(props) {
    const id = useId(); // Unique ID per instance
    
    useInsertionEffect(() => {
      if (styleMap.has(id)) return;
      
      const className = `styled-${styleId++}`;
      const css = `.${className} { ${styles} }`;
      
      const style = document.createElement('style');
      style.textContent = css;
      document.head.appendChild(style);
      
      styleMap.set(id, { style, className });
      
      return () => {
        style.remove();
        styleMap.delete(id);
      };
    }, [id]);
    
    const { className } = styleMap.get(id) || {};
    
    return React.createElement(tag, {
      ...props,
      className: `${className} ${props.className || ''}`
    });
  };
}

// Usage
const StyledButton = styled('button', `
  background: blue;
  color: white;
  padding: 10px 20px;
  border: none;
  border-radius: 4px;
`);

function App() {
  return <StyledButton>Click Me</StyledButton>;
}
```

## Key Takeaways 💡

1. **Specialized hook** - Only for CSS-in-JS library authors
2. **Earliest timing** - Runs before any DOM mutations
3. **Style injection only** - Don't use for regular side effects
4. **Refs not available** - Too early in render cycle
5. **Performance impact** - Blocks rendering like useLayoutEffect
6. **Regular apps** - Use useEffect or useLayoutEffect instead
7. **CSS-in-JS libraries** - This is your tool for style injection
8. **Prevents reflow** - Styles available before layout calculation

## Summary

**Use useInsertionEffect when:**
- Building a CSS-in-JS library
- Injecting dynamic `<style>` tags
- Need styles before any layout calculations

**Don't use useInsertionEffect for:**
- Regular application development
- Data fetching
- Event listeners  
- DOM measurements
- Anything refs-related

**For 99% of cases, use `useEffect` or `useLayoutEffect` instead!**