# useContext Hook

## What is useContext?

`useContext` is a React Hook that allows you to **read and subscribe to context** from your component. It enables **sharing data across the component tree** without passing props through every level (avoiding "prop drilling").

**Think of it as:** "A global state store that any component can access directly."

## MVVM Concept Similarity 🎯

If you're familiar with MVVM (Model-View-ViewModel) pattern, `useContext` works similarly:

### MVVM Architecture
```
Model (Data) ←→ ViewModel (Logic) ←→ View (UI)
     ↓              ↓                    ↓
  Context        Provider             Components
```

### Comparison Table

| MVVM Concept | React Context | Description |
|--------------|---------------|-------------|
| **Model** | Context Value | The data/state to share |
| **ViewModel** | Provider Component | Manages and provides data |
| **View** | Consumer Components | UI that reads the data |
| **Data Binding** | `useContext()` | Access to shared data |
| **Observable** | Context Re-render | Auto-updates when data changes |

### Real-World Analogy

```
MVVM (Mobile App):
  LoginViewModel → provides user state → LoginView displays it
  
React Context:
  UserProvider → provides user context → UserProfile accesses it
  
Both solve the same problem: Centralized state management!
```

## The Problem Without Context (Prop Drilling)

```jsx
// ❌ Passing props through multiple levels
function App() {
  const [user, setUser] = useState({ name: 'John', role: 'admin' });
  
  return <Layout user={user} setUser={setUser} />;
}

function Layout({ user, setUser }) {
  // Layout doesn't use user, just passes it down
  return <Sidebar user={user} setUser={setUser} />;
}

function Sidebar({ user, setUser }) {
  // Sidebar doesn't use user either, just passes it down
  return <UserMenu user={user} setUser={setUser} />;
}

function UserMenu({ user, setUser }) {
  // Finally uses user here!
  return <div>{user.name}</div>;
}

// Problem: Layout and Sidebar are polluted with props they don't use
```

## The Solution With Context

```jsx
// ✅ Create context once
const UserContext = createContext();

function App() {
  const [user, setUser] = useState({ name: 'John', role: 'admin' });
  
  // Wrap with Provider
  return (
    <UserContext.Provider value={{ user, setUser }}>
      <Layout />
    </UserContext.Provider>
  );
}

function Layout() {
  // No props needed!
  return <Sidebar />;
}

function Sidebar() {
  // No props needed!
  return <UserMenu />;
}

function UserMenu() {
  // Access context directly
  const { user, setUser } = useContext(UserContext);
  return <div>{user.name}</div>;
}

// Clean! No prop drilling through intermediate components
```

## Syntax

### 1. Create Context

```jsx
import { createContext } from 'react';

const MyContext = createContext(defaultValue);
```

### 2. Provide Context

```jsx
<MyContext.Provider value={someValue}>
  <ChildComponents />
</MyContext.Provider>
```

### 3. Consume Context

```jsx
import { useContext } from 'react';

function ChildComponent() {
  const value = useContext(MyContext);
  return <div>{value}</div>;
}
```

## How Context Works

### The Mechanism

```
1. Create Context
   → const ThemeContext = createContext()

2. Provider Wraps Tree
   → <ThemeContext.Provider value="dark">
       <App />
     </ThemeContext.Provider>

3. Any Child Can Access
   → const theme = useContext(ThemeContext)
   → Returns "dark"

4. Value Changes
   → Provider value updates
   → All consumers re-render automatically
```

### Component Tree Visualization

```
<ThemeProvider value="dark">           ← Provider
  <App>
    <Header>                            ← Doesn't need theme
      <Logo />                          ← Doesn't need theme
      <ThemeToggle />                   ← useContext(ThemeContext) ✅
    </Header>
    <Main>                              ← Doesn't need theme
      <Sidebar>                         ← Doesn't need theme
        <ThemeDisplay />                ← useContext(ThemeContext) ✅
      </Sidebar>
    </Main>
  </App>
</ThemeProvider>

Only ThemeToggle and ThemeDisplay access context directly!
```

## Examples

### Example 1: Theme Context (Basic)

```jsx
import { createContext, useContext, useState } from 'react';

// 1. Create context
const ThemeContext = createContext();

// 2. Create provider component
function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  
  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
  };
  
  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// 3. Custom hook for easier access
function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

// 4. Use in components
function App() {
  return (
    <ThemeProvider>
      <Header />
      <Main />
      <Footer />
    </ThemeProvider>
  );
}

function Header() {
  const { theme, toggleTheme } = useTheme();
  
  return (
    <header style={{ background: theme === 'dark' ? '#333' : '#fff' }}>
      <h1>My App</h1>
      <button onClick={toggleTheme}>
        Switch to {theme === 'dark' ? 'light' : 'dark'} mode
      </button>
    </header>
  );
}

function Main() {
  const { theme } = useTheme();
  
  return (
    <main style={{ background: theme === 'dark' ? '#222' : '#f0f0f0' }}>
      <p>Content area</p>
    </main>
  );
}
```

### Example 2: User Authentication Context

```jsx
import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    // Check if user is logged in on mount
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);
  
  const login = async (email, password) => {
    try {
      const response = await fetch('/api/login', {
        method: 'POST',
        body: JSON.stringify({ email, password })
      });
      const userData = await response.json();
      setUser(userData);
      localStorage.setItem('user', JSON.stringify(userData));
      return { success: true };
    } catch (error) {
      return { success: false, error: error.message };
    }
  };
  
  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
  };
  
  const value = {
    user,
    loading,
    login,
    logout,
    isAuthenticated: !!user
  };
  
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

// Custom hook
function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

// Usage in components
function LoginPage() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(email, password);
    if (result.success) {
      console.log('Logged in!');
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input 
        type="email" 
        value={email} 
        onChange={(e) => setEmail(e.target.value)} 
      />
      <input 
        type="password" 
        value={password} 
        onChange={(e) => setPassword(e.target.value)} 
      />
      <button type="submit">Login</button>
    </form>
  );
}

function UserProfile() {
  const { user, logout } = useAuth();
  
  if (!user) return <p>Please log in</p>;
  
  return (
    <div>
      <h2>Welcome, {user.name}!</h2>
      <p>Email: {user.email}</p>
      <button onClick={logout}>Logout</button>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Access denied. Please log in.</div>;
  
  return children;
}
```

### Example 3: Multi-Language Context (i18n)

```jsx
import { createContext, useContext, useState } from 'react';

const translations = {
  en: {
    welcome: 'Welcome',
    logout: 'Logout',
    settings: 'Settings'
  },
  vi: {
    welcome: 'Chào mừng',
    logout: 'Đăng xuất',
    settings: 'Cài đặt'
  },
  es: {
    welcome: 'Bienvenido',
    logout: 'Cerrar sesión',
    settings: 'Configuración'
  }
};

const LanguageContext = createContext();

function LanguageProvider({ children }) {
  const [language, setLanguage] = useState('en');
  
  const t = (key) => {
    return translations[language][key] || key;
  };
  
  const changeLanguage = (lang) => {
    if (translations[lang]) {
      setLanguage(lang);
      localStorage.setItem('language', lang);
    }
  };
  
  return (
    <LanguageContext.Provider value={{ language, t, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}

// Usage
function Header() {
  const { t, language, changeLanguage } = useLanguage();
  
  return (
    <header>
      <h1>{t('welcome')}</h1>
      <select value={language} onChange={(e) => changeLanguage(e.target.value)}>
        <option value="en">English</option>
        <option value="vi">Tiếng Việt</option>
        <option value="es">Español</option>
      </select>
    </header>
  );
}

function Navigation() {
  const { t } = useLanguage();
  
  return (
    <nav>
      <a href="/settings">{t('settings')}</a>
      <button>{t('logout')}</button>
    </nav>
  );
}
```

### Example 4: Shopping Cart Context

```jsx
import { createContext, useContext, useReducer } from 'react';

const CartContext = createContext();

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM':
      const existingIndex = state.items.findIndex(
        item => item.id === action.payload.id
      );
      
      if (existingIndex >= 0) {
        const newItems = [...state.items];
        newItems[existingIndex].quantity += 1;
        return { ...state, items: newItems };
      }
      
      return {
        ...state,
        items: [...state.items, { ...action.payload, quantity: 1 }]
      };
      
    case 'REMOVE_ITEM':
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload)
      };
      
    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map(item =>
          item.id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        )
      };
      
    case 'CLEAR_CART':
      return { ...state, items: [] };
      
    default:
      return state;
  }
}

function CartProvider({ children }) {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  
  const addItem = (item) => {
    dispatch({ type: 'ADD_ITEM', payload: item });
  };
  
  const removeItem = (id) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  };
  
  const updateQuantity = (id, quantity) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
  };
  
  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };
  
  const totalItems = state.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = state.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  
  const value = {
    items: state.items,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
    totalItems,
    totalPrice
  };
  
  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
}

function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}

// Usage
function ProductCard({ product }) {
  const { addItem } = useCart();
  
  return (
    <div>
      <h3>{product.name}</h3>
      <p>${product.price}</p>
      <button onClick={() => addItem(product)}>Add to Cart</button>
    </div>
  );
}

function CartIcon() {
  const { totalItems } = useCart();
  
  return (
    <div>
      🛒 Cart ({totalItems})
    </div>
  );
}

function CartPage() {
  const { items, removeItem, updateQuantity, totalPrice, clearCart } = useCart();
  
  return (
    <div>
      <h2>Shopping Cart</h2>
      {items.map(item => (
        <div key={item.id}>
          <span>{item.name}</span>
          <input
            type="number"
            value={item.quantity}
            onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
            min="1"
          />
          <span>${item.price * item.quantity}</span>
          <button onClick={() => removeItem(item.id)}>Remove</button>
        </div>
      ))}
      <p>Total: ${totalPrice.toFixed(2)}</p>
      <button onClick={clearCart}>Clear Cart</button>
    </div>
  );
}
```

### Example 5: Multiple Contexts (Nested Providers)

```jsx
import { createContext, useContext, useState } from 'react';

// Theme Context
const ThemeContext = createContext();

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState('light');
  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

function useTheme() {
  return useContext(ThemeContext);
}

// User Context
const UserContext = createContext();

function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

function useUser() {
  return useContext(UserContext);
}

// Settings Context
const SettingsContext = createContext();

function SettingsProvider({ children }) {
  const [settings, setSettings] = useState({
    notifications: true,
    sound: true
  });
  return (
    <SettingsContext.Provider value={{ settings, setSettings }}>
      {children}
    </SettingsContext.Provider>
  );
}

function useSettings() {
  return useContext(SettingsContext);
}

// App with multiple providers
function App() {
  return (
    <ThemeProvider>
      <UserProvider>
        <SettingsProvider>
          <Dashboard />
        </SettingsProvider>
      </UserProvider>
    </ThemeProvider>
  );
}

// Component using multiple contexts
function Dashboard() {
  const { theme } = useTheme();
  const { user } = useUser();
  const { settings } = useSettings();
  
  return (
    <div style={{ background: theme === 'dark' ? '#333' : '#fff' }}>
      <h1>Welcome, {user?.name || 'Guest'}</h1>
      <p>Notifications: {settings.notifications ? 'On' : 'Off'}</p>
    </div>
  );
}
```

### Example 6: Context with Local Storage Persistence

```jsx
import { createContext, useContext, useState, useEffect } from 'react';

const PreferencesContext = createContext();

function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(() => {
    // Initialize from localStorage
    const stored = localStorage.getItem('preferences');
    return stored ? JSON.parse(stored) : {
      fontSize: 'medium',
      autoSave: true,
      layout: 'grid'
    };
  });
  
  // Sync to localStorage on changes
  useEffect(() => {
    localStorage.setItem('preferences', JSON.stringify(preferences));
  }, [preferences]);
  
  const updatePreference = (key, value) => {
    setPreferences(prev => ({
      ...prev,
      [key]: value
    }));
  };
  
  const resetPreferences = () => {
    const defaults = {
      fontSize: 'medium',
      autoSave: true,
      layout: 'grid'
    };
    setPreferences(defaults);
    localStorage.removeItem('preferences');
  };
  
  return (
    <PreferencesContext.Provider 
      value={{ preferences, updatePreference, resetPreferences }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

function usePreferences() {
  const context = useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return context;
}

// Usage
function SettingsPanel() {
  const { preferences, updatePreference, resetPreferences } = usePreferences();
  
  return (
    <div>
      <h2>Settings</h2>
      
      <label>
        Font Size:
        <select
          value={preferences.fontSize}
          onChange={(e) => updatePreference('fontSize', e.target.value)}
        >
          <option value="small">Small</option>
          <option value="medium">Medium</option>
          <option value="large">Large</option>
        </select>
      </label>
      
      <label>
        Auto Save:
        <input
          type="checkbox"
          checked={preferences.autoSave}
          onChange={(e) => updatePreference('autoSave', e.target.checked)}
        />
      </label>
      
      <label>
        Layout:
        <select
          value={preferences.layout}
          onChange={(e) => updatePreference('layout', e.target.value)}
        >
          <option value="grid">Grid</option>
          <option value="list">List</option>
        </select>
      </label>
      
      <button onClick={resetPreferences}>Reset to Defaults</button>
    </div>
  );
}

function ContentArea() {
  const { preferences } = usePreferences();
  
  const fontSize = {
    small: '14px',
    medium: '16px',
    large: '18px'
  }[preferences.fontSize];
  
  return (
    <div style={{ fontSize }}>
      <p>Content with {preferences.fontSize} font size</p>
      <div className={preferences.layout}>
        {/* Content rendered based on layout preference */}
      </div>
    </div>
  );
}
```

### Example 7: Context with API Integration

```jsx
import { createContext, useContext, useState, useEffect } from 'react';

const DataContext = createContext();

function DataProvider({ children }) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/data');
      const result = await response.json();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchData();
  }, []);
  
  const addItem = async (item) => {
    try {
      const response = await fetch('/api/data', {
        method: 'POST',
        body: JSON.stringify(item)
      });
      const newItem = await response.json();
      setData(prev => [...prev, newItem]);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };
  
  const updateItem = async (id, updates) => {
    try {
      const response = await fetch(`/api/data/${id}`, {
        method: 'PUT',
        body: JSON.stringify(updates)
      });
      const updated = await response.json();
      setData(prev => prev.map(item => item.id === id ? updated : item));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };
  
  const deleteItem = async (id) => {
    try {
      await fetch(`/api/data/${id}`, { method: 'DELETE' });
      setData(prev => prev.filter(item => item.id !== id));
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };
  
  const value = {
    data,
    loading,
    error,
    fetchData,
    addItem,
    updateItem,
    deleteItem
  };
  
  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  );
}

function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
}

// Usage
function DataList() {
  const { data, loading, error, deleteItem } = useData();
  
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  
  return (
    <ul>
      {data.map(item => (
        <li key={item.id}>
          {item.name}
          <button onClick={() => deleteItem(item.id)}>Delete</button>
        </li>
      ))}
    </ul>
  );
}

function AddItemForm() {
  const { addItem } = useData();
  const [name, setName] = useState('');
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await addItem({ name });
    if (result.success) {
      setName('');
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <button type="submit">Add</button>
    </form>
  );
}
```

### Example 8: Combining Context + Reducer (Advanced State Management)

```jsx
import { createContext, useContext, useReducer } from 'react';

// State structure
const initialState = {
  todos: [],
  filter: 'all', // all, active, completed
  sortBy: 'date' // date, priority
};

// Reducer
function appReducer(state, action) {
  switch (action.type) {
    case 'ADD_TODO':
      return {
        ...state,
        todos: [...state.todos, {
          id: Date.now(),
          text: action.payload,
          completed: false,
          priority: 'medium',
          createdAt: new Date()
        }]
      };
      
    case 'TOGGLE_TODO':
      return {
        ...state,
        todos: state.todos.map(todo =>
          todo.id === action.payload
            ? { ...todo, completed: !todo.completed }
            : todo
        )
      };
      
    case 'DELETE_TODO':
      return {
        ...state,
        todos: state.todos.filter(todo => todo.id !== action.payload)
      };
      
    case 'SET_FILTER':
      return {
        ...state,
        filter: action.payload
      };
      
    case 'SET_SORT':
      return {
        ...state,
        sortBy: action.payload
      };
      
    default:
      return state;
  }
}

// Context
const AppContext = createContext();

// Provider
function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  
  // Computed values
  const filteredTodos = state.todos.filter(todo => {
    if (state.filter === 'active') return !todo.completed;
    if (state.filter === 'completed') return todo.completed;
    return true;
  });
  
  const sortedTodos = [...filteredTodos].sort((a, b) => {
    if (state.sortBy === 'priority') {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    }
    return b.createdAt - a.createdAt;
  });
  
  const value = {
    state,
    dispatch,
    todos: sortedTodos,
    stats: {
      total: state.todos.length,
      active: state.todos.filter(t => !t.completed).length,
      completed: state.todos.filter(t => t.completed).length
    }
  };
  
  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

// Components
function TodoApp() {
  return (
    <AppProvider>
      <Header />
      <TodoForm />
      <TodoFilters />
      <TodoList />
      <TodoStats />
    </AppProvider>
  );
}

function TodoForm() {
  const { dispatch } = useApp();
  const [text, setText] = useState('');
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (text.trim()) {
      dispatch({ type: 'ADD_TODO', payload: text });
      setText('');
    }
  };
  
  return (
    <form onSubmit={handleSubmit}>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <button type="submit">Add Todo</button>
    </form>
  );
}

function TodoList() {
  const { todos, dispatch } = useApp();
  
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>
          <input
            type="checkbox"
            checked={todo.completed}
            onChange={() => dispatch({ type: 'TOGGLE_TODO', payload: todo.id })}
          />
          <span style={{ textDecoration: todo.completed ? 'line-through' : 'none' }}>
            {todo.text}
          </span>
          <button onClick={() => dispatch({ type: 'DELETE_TODO', payload: todo.id })}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}

function TodoFilters() {
  const { state, dispatch } = useApp();
  
  return (
    <div>
      <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'all' })}>
        All
      </button>
      <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'active' })}>
        Active
      </button>
      <button onClick={() => dispatch({ type: 'SET_FILTER', payload: 'completed' })}>
        Completed
      </button>
    </div>
  );
}

function TodoStats() {
  const { stats } = useApp();
  
  return (
    <div>
      <p>Total: {stats.total}</p>
      <p>Active: {stats.active}</p>
      <p>Completed: {stats.completed}</p>
    </div>
  );
}
```

## Parameters

### `createContext(defaultValue)`

```jsx
const MyContext = createContext(defaultValue);
```

- **defaultValue** (optional): Used when no Provider is found above in the tree
- Only used if component has no matching Provider
- Useful for testing components in isolation

### `useContext(Context)`

```jsx
const value = useContext(MyContext);
```

- **Context**: The context object created with `createContext`
- Returns the current context value
- Value determined by nearest `<Context.Provider>` above

## Returns

`useContext` returns the **context value** for the context you passed:
- Determined by the `value` prop of the nearest `<Context.Provider>`
- If no Provider exists, returns the `defaultValue` from `createContext`
- Always up-to-date (re-renders when context changes)

## Important Rules ⚠️

### Rule 1: Context Provider Must Wrap Consumers

```jsx
// ❌ WRONG - useContext called outside Provider
function App() {
  return (
    <div>
      <ComponentUsingContext /> {/* Error! No provider */}
      <ThemeProvider>
        <OtherComponent />
      </ThemeProvider>
    </div>
  );
}

// ✅ CORRECT - Provider wraps all consumers
function App() {
  return (
    <ThemeProvider>
      <ComponentUsingContext /> {/* Works! */}
      <OtherComponent />
    </ThemeProvider>
  );
}
```

### Rule 2: Call useContext at Top Level

```jsx
// ✅ CORRECT
function Component() {
  const theme = useContext(ThemeContext);
  return <div>{theme}</div>;
}

// ❌ WRONG - Inside condition
function Component() {
  if (condition) {
    const theme = useContext(ThemeContext);
  }
}

// ❌ WRONG - Inside loop
function Component() {
  items.map(() => {
    const theme = useContext(ThemeContext);
  });
}
```

### Rule 3: Always Check for undefined

```jsx
// ✅ Best practice - Custom hook with error check
function useTheme() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}

// Usage - Safe!
function Component() {
  const theme = useTheme(); // Clear error if used incorrectly
}
```

### Rule 4: Avoid Context for Everything

```jsx
// ❌ OVERKILL - Simple prop is better
<ThemeContext.Provider value={theme}>
  <Button theme={theme} /> {/* Just one level, use prop */}
</ThemeContext.Provider>

// ✅ GOOD USE - Multiple levels
<ThemeContext.Provider value={theme}>
  <Layout>
    <Header>
      <Logo>
        <ThemeToggle /> {/* Many levels deep, context is good */}
      </Logo>
    </Header>
  </Layout>
</ThemeContext.Provider>
```

## Performance Considerations

### Re-rendering Behavior

```jsx
// ⚠️ All consumers re-render when context value changes
function App() {
  const [theme, setTheme] = useState('light');
  const [user, setUser] = useState(null);
  
  // New object every render - causes unnecessary re-renders!
  const value = { theme, user, setTheme, setUser };
  
  return (
    <AppContext.Provider value={value}>
      <Components /> {/* All re-render even if only theme changed */}
    </AppContext.Provider>
  );
}
```

### Optimization 1: useMemo for Context Value

```jsx
// ✅ Memoize context value
function App() {
  const [theme, setTheme] = useState('light');
  const [user, setUser] = useState(null);
  
  const value = useMemo(
    () => ({ theme, user, setTheme, setUser }),
    [theme, user]
  );
  
  return (
    <AppContext.Provider value={value}>
      <Components /> {/* Only re-renders when theme or user changes */}
    </AppContext.Provider>
  );
}
```

### Optimization 2: Split Contexts

```jsx
// ✅ Separate contexts for different concerns
function App() {
  return (
    <ThemeProvider>
      <UserProvider>
        <Components />
      </UserProvider>
    </ThemeProvider>
  );
}

// Component only re-renders when theme changes, not user
function ThemedButton() {
  const { theme } = useTheme(); // Only subscribes to theme
  return <button style={{ background: theme }}>Click</button>;
}
```

### Optimization 3: React.memo for Consumers

```jsx
// ✅ Prevent re-renders of expensive components
const ExpensiveComponent = React.memo(() => {
  const { theme } = useTheme();
  
  // Expensive rendering
  return <div>{theme}</div>;
});
```

## Common Patterns

### Pattern 1: Context + Custom Hook

```jsx
// Always pair context with custom hook
const MyContext = createContext();

function MyProvider({ children }) {
  const [state, setState] = useState();
  return (
    <MyContext.Provider value={{ state, setState }}>
      {children}
    </MyContext.Provider>
  );
}

function useMyContext() {
  const context = useContext(MyContext);
  if (!context) {
    throw new Error('useMyContext must be used within MyProvider');
  }
  return context;
}

// Users only import the hook, not the context
export { MyProvider, useMyContext };
```

### Pattern 2: Composition of Providers

```jsx
// Combine multiple providers
function AppProviders({ children }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <LanguageProvider>
          <DataProvider>
            {children}
          </DataProvider>
        </LanguageProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

// Clean usage
function App() {
  return (
    <AppProviders>
      <Routes />
    </AppProviders>
  );
}
```

### Pattern 3: Context with Reducer

```jsx
// State management with reducer
const StateContext = createContext();
const DispatchContext = createContext();

function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  
  return (
    <StateContext.Provider value={state}>
      <DispatchContext.Provider value={dispatch}>
        {children}
      </DispatchContext.Provider>
    </StateContext.Provider>
  );
}

// Separate hooks for state and dispatch
function useState() {
  return useContext(StateContext);
}

function useDispatch() {
  return useContext(DispatchContext);
}
```

## Context vs Other Solutions

| Scenario | Solution | Why |
|----------|----------|-----|
| 2-3 levels of props | **Props** | Simple, explicit, better performance |
| Deep nesting (5+ levels) | **Context** | Avoid prop drilling |
| Complex state logic | **Context + Reducer** | Centralized state management |
| Global app state | **Redux/Zustand** | Better DevTools, middleware, time-travel |
| Server state | **React Query** | Caching, refetching, optimistic updates |
| Form state | **Form libraries** | Validation, field tracking |

## Debugging Context

### Check Provider Location

```jsx
// Add console.log in provider
function MyProvider({ children }) {
  console.log('MyProvider rendered');
  return <MyContext.Provider value={value}>{children}</MyContext.Provider>;
}
```

### Check Value Changes

```jsx
function MyProvider({ children }) {
  const value = useMemo(() => {
    console.log('Context value created:', value);
    return value;
  }, [dependencies]);
  
  return <MyContext.Provider value={value}>{children}</MyContext.Provider>;
}
```

### React DevTools

1. Open React DevTools
2. Find Provider component
3. Check "props" → "value"
4. See which consumers are subscribed

## Common Mistakes

### Mistake 1: New Object Every Render

```jsx
// ❌ New object = all consumers re-render
function Provider({ children }) {
  const [state, setState] = useState();
  return (
    <Context.Provider value={{ state, setState }}>
      {children}
    </Context.Provider>
  );
}

// ✅ Memoized value
function Provider({ children }) {
  const [state, setState] = useState();
  const value = useMemo(() => ({ state, setState }), [state]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
```

### Mistake 2: Context for Everything

```jsx
// ❌ Overusing context
<ThemeContext.Provider>
  <UserContext.Provider>
    <SettingsContext.Provider>
      <PreferencesContext.Provider>
        <NotificationsContext.Provider>
          {/* Too many! */}
```

### Mistake 3: Forgetting Error Handling

```jsx
// ❌ No error check
function useMyContext() {
  return useContext(MyContext); // Returns undefined if no provider
}

// ✅ With error check
function useMyContext() {
  const context = useContext(MyContext);
  if (!context) {
    throw new Error('useMyContext must be used within MyProvider');
  }
  return context;
}
```

## Key Takeaways 💡

1. **Avoid prop drilling** - Share data across component tree
2. **Similar to MVVM** - Provider (ViewModel) → Context (Model) → Components (View)
3. **Custom hooks** - Always create custom hook for each context
4. **Performance** - Memoize context values to prevent unnecessary re-renders
5. **Split contexts** - Separate concerns for better performance
6. **Not for everything** - Use props for simple cases
7. **Combine with reducer** - Advanced state management pattern
8. **Error handling** - Check if context is undefined

## Summary

**Use `useContext()` when:**
- Prop drilling through 3+ levels
- Global app state (theme, auth, language)
- Data needed by many components
- Building reusable component libraries

**Don't use `useContext()` for:**
- Simple 1-2 level prop passing
- Frequently changing values (consider alternatives)
- Complex state logic (consider Redux/Zustand)
- Server state (use React Query)

**MVVM Connection:**
```
React Context ≈ ViewModel in MVVM
- Central data source
- Observable/reactive
- Consumed by multiple views
- Separates UI from state logic
```

**Remember:** Context is about **dependency injection** and **avoiding prop drilling**, not primarily about performance or complex state management!