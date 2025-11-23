# useId Hook

## What is useId?

`useId` is a React Hook that generates **unique, stable IDs** that are consistent across server and client rendering. It's primarily used for accessibility attributes that require unique identifiers.

**Perfect for:**
- Connecting form labels with inputs (`htmlFor` and `id`)
- Linking ARIA attributes (`aria-labelledby`, `aria-describedby`)
- Creating unique IDs for multiple instances of the same component

## Syntax

```jsx
const id = useId();
```

## Why useId?

### ❌ The Problem Without useId

```jsx
// ❌ BAD - IDs can clash between component instances
function Checkbox() {
  return (
    <>
      <label htmlFor="checkbox">Accept terms</label>
      <input id="checkbox" type="checkbox" />
    </>
  );
}

function Form() {
  return (
    <>
      <Checkbox /> {/* id="checkbox" */}
      <Checkbox /> {/* id="checkbox" - DUPLICATE! */}
    </>
  );
}
// Both checkboxes have the same ID - clicking either label affects the first checkbox!
```

### ✅ The Solution With useId

```jsx
// ✅ GOOD - Each instance gets unique ID
function Checkbox() {
  const id = useId();
  
  return (
    <>
      <label htmlFor={id}>Accept terms</label>
      <input id={id} type="checkbox" />
    </>
  );
}

function Form() {
  return (
    <>
      <Checkbox /> {/* id=":r1:" */}
      <Checkbox /> {/* id=":r2:" - UNIQUE! */}
    </>
  );
}
// Each checkbox has its own unique ID!
```

## Examples

### Example 1: Form Label and Input

```jsx
function NameField() {
  const id = useId();
  
  return (
    <div>
      <label htmlFor={id}>Name:</label>
      <input id={id} type="text" name="name" />
    </div>
  );
}

// Usage - multiple instances work correctly
function RegistrationForm() {
  return (
    <form>
      <NameField /> {/* Generates :r1: */}
      <NameField /> {/* Generates :r2: */}
    </form>
  );
}
```

**Why it matters:** Screen readers announce the correct label for each input.

### Example 2: Multiple Related IDs

```jsx
function PasswordField() {
  const id = useId();
  
  return (
    <div>
      <label htmlFor={id}>Password:</label>
      <input 
        id={id}
        type="password"
        aria-describedby={`${id}-hint`}
      />
      <span id={`${id}-hint`}>
        Must be at least 8 characters
      </span>
    </div>
  );
}
```

**Pattern:** Use the base ID to create related IDs with suffixes.

### Example 3: ARIA Attributes

```jsx
function Tooltip({ children, tooltip }) {
  const id = useId();
  
  return (
    <>
      <button aria-describedby={id}>
        {children}
      </button>
      <div role="tooltip" id={id}>
        {tooltip}
      </div>
    </>
  );
}

// Usage
function App() {
  return (
    <>
      <Tooltip tooltip="Save your work">Save</Tooltip>
      <Tooltip tooltip="Discard changes">Cancel</Tooltip>
    </>
  );
}
```

### Example 4: Radio Button Group

```jsx
function RadioGroup({ options, name }) {
  const id = useId();
  
  return (
    <fieldset>
      <legend>Choose an option:</legend>
      {options.map((option, index) => {
        const optionId = `${id}-${index}`;
        return (
          <div key={option.value}>
            <input
              type="radio"
              id={optionId}
              name={name}
              value={option.value}
            />
            <label htmlFor={optionId}>{option.label}</label>
          </div>
        );
      })}
    </fieldset>
  );
}

// Usage
function Survey() {
  return (
    <RadioGroup
      name="color"
      options={[
        { value: 'red', label: 'Red' },
        { value: 'blue', label: 'Blue' },
        { value: 'green', label: 'Green' }
      ]}
    />
  );
}
```

### Example 5: Error Message Connection

```jsx
function EmailField() {
  const id = useId();
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  
  const validateEmail = (value) => {
    if (!value.includes('@')) {
      setError('Invalid email address');
    } else {
      setError('');
    }
  };
  
  return (
    <div>
      <label htmlFor={id}>Email:</label>
      <input
        id={id}
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          validateEmail(e.target.value);
        }}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && (
        <span id={`${id}-error`} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
```

**Accessibility:** Screen readers announce the error message when the input is invalid.

### Example 6: Accordion Component

```jsx
function AccordionItem({ title, children }) {
  const id = useId();
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div>
      <button
        id={`${id}-button`}
        aria-expanded={isOpen}
        aria-controls={`${id}-panel`}
        onClick={() => setIsOpen(!isOpen)}
      >
        {title}
      </button>
      <div
        id={`${id}-panel`}
        role="region"
        aria-labelledby={`${id}-button`}
        hidden={!isOpen}
      >
        {children}
      </div>
    </div>
  );
}

// Usage
function FAQ() {
  return (
    <>
      <AccordionItem title="What is React?">
        React is a JavaScript library...
      </AccordionItem>
      <AccordionItem title="What are hooks?">
        Hooks are functions that...
      </AccordionItem>
    </>
  );
}
```

### Example 7: Combobox / Autocomplete

```jsx
function Autocomplete({ options }) {
  const id = useId();
  const [value, setValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  
  const filteredOptions = options.filter(opt =>
    opt.toLowerCase().includes(value.toLowerCase())
  );
  
  return (
    <div>
      <label htmlFor={id}>Search:</label>
      <input
        id={id}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onFocus={() => setIsOpen(true)}
        onBlur={() => setTimeout(() => setIsOpen(false), 200)}
        aria-autocomplete="list"
        aria-controls={`${id}-listbox`}
        aria-expanded={isOpen}
      />
      {isOpen && (
        <ul
          id={`${id}-listbox`}
          role="listbox"
          aria-labelledby={id}
        >
          {filteredOptions.map((option, index) => (
            <li
              key={option}
              id={`${id}-option-${index}`}
              role="option"
              onClick={() => setValue(option)}
            >
              {option}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
```

### Example 8: Dialog/Modal

```jsx
function Dialog({ isOpen, title, children, onClose }) {
  const id = useId();
  
  if (!isOpen) return null;
  
  return (
    <div
      role="dialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-description`}
      aria-modal="true"
    >
      <h2 id={`${id}-title`}>{title}</h2>
      <div id={`${id}-description`}>
        {children}
      </div>
      <button onClick={onClose}>Close</button>
    </div>
  );
}
```

## Parameters

`useId()` takes **no parameters**.

```jsx
const id = useId(); // No arguments needed
```

## Returns

`useId` returns a **unique ID string** like:
- `:r1:`
- `:r2:`
- `:r3:` etc.

**Important characteristics:**
- **Unique** per component instance
- **Stable** across re-renders
- **Consistent** between server and client
- **Not human-readable** (not meant to be)

## Important Rules ⚠️

### Rule 1: Call at Top Level Only

```jsx
// ✅ CORRECT - Top level of component
function MyComponent() {
  const id = useId();
  return <input id={id} />;
}

// ❌ WRONG - Inside condition
function MyComponent() {
  if (condition) {
    const id = useId(); // Error!
  }
}

// ❌ WRONG - Inside loop
function MyComponent() {
  items.map(item => {
    const id = useId(); // Error!
  });
}
```

### Rule 2: Don't Use for List Keys

```jsx
// ❌ WRONG - Don't use useId for keys
function TodoList({ todos }) {
  const id = useId();
  
  return (
    <ul>
      {todos.map((todo, index) => (
        <li key={`${id}-${index}`}> {/* Wrong! */}
          {todo.text}
        </li>
      ))}
    </ul>
  );
}

// ✅ CORRECT - Use data-based keys
function TodoList({ todos }) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}> {/* Use data ID */}
          {todo.text}
        </li>
      ))}
    </ul>
  );
}
```

**Why?** Keys need to be stable based on data, not component instances.

### Rule 3: Don't Generate IDs Yourself

```jsx
// ❌ BAD - Manual ID generation
let counter = 0;
function MyComponent() {
  const id = `input-${counter++}`; // Not SSR-safe!
  return <input id={id} />;
}

// ❌ BAD - Random IDs
function MyComponent() {
  const id = `input-${Math.random()}`; // Different on server/client!
  return <input id={id} />;
}

// ✅ GOOD - Use useId
function MyComponent() {
  const id = useId(); // SSR-safe and consistent
  return <input id={id} />;
}
```

### Rule 4: Use with Related Elements Only

```jsx
// ✅ GOOD - Connecting related elements
function Field() {
  const id = useId();
  return (
    <>
      <label htmlFor={id}>Name</label>
      <input id={id} />
    </>
  );
}

// ❌ UNNECESSARY - Not needed for standalone elements
function Button() {
  const id = useId(); // Not needed
  return <button>Click</button>; // No ID required
}
```

## Common Patterns

### Pattern 1: Base ID with Suffixes

```jsx
function FormField({ label, hint }) {
  const id = useId();
  
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input 
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
      />
      {hint && <span id={`${id}-hint`}>{hint}</span>}
    </div>
  );
}
```

### Pattern 2: Shared ID Across Related Components

```jsx
function FormGroup({ children }) {
  const id = useId();
  
  return (
    <fieldset>
      <legend id={`${id}-legend`}>Group Title</legend>
      {React.Children.map(children, child =>
        React.cloneElement(child, { groupId: id })
      )}
    </fieldset>
  );
}
```

### Pattern 3: Multiple IDs in One Component

```jsx
function DualInput() {
  const nameId = useId();
  const emailId = useId();
  
  return (
    <>
      <div>
        <label htmlFor={nameId}>Name:</label>
        <input id={nameId} type="text" />
      </div>
      <div>
        <label htmlFor={emailId}>Email:</label>
        <input id={emailId} type="email" />
      </div>
    </>
  );
}
```

## Server-Side Rendering (SSR)

### Why useId is Important for SSR

```jsx
// ❌ PROBLEM - Mismatch between server and client
function Input() {
  const [id] = useState(() => Math.random()); // Different on server/client!
  return <input id={id} />;
}

// ✅ SOLUTION - Same ID on server and client
function Input() {
  const id = useId(); // Consistent everywhere
  return <input id={id} />;
}
```

**Hydration:** `useId` ensures the same IDs are generated during server rendering and client hydration, preventing React hydration errors.

## Accessibility Benefits

### Screen Reader Announcements

```jsx
function AccessibleForm() {
  const nameId = useId();
  const errorId = useId();
  const [error, setError] = useState('');
  
  return (
    <div>
      <label htmlFor={nameId}>Full Name</label>
      <input
        id={nameId}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <span id={errorId} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
```

**Benefits:**
- Screen readers read labels correctly
- Error messages are announced immediately
- Relationships between elements are clear

## When NOT to Use useId

### ❌ Don't Use for CSS Classes

```jsx
// ❌ WRONG
function Component() {
  const id = useId();
  return <div className={id}>Content</div>; // Ugly class name
}

// ✅ BETTER - Use CSS modules or descriptive names
import styles from './Component.module.css';

function Component() {
  return <div className={styles.container}>Content</div>;
}
```

### ❌ Don't Use for Data IDs

```jsx
// ❌ WRONG - Don't use for database IDs
function SaveUser() {
  const id = useId();
  saveUser({ id, name: 'John' }); // Wrong!
}

// ✅ CORRECT - Generate on backend
function SaveUser() {
  const user = await createUser({ name: 'John' }); // Server generates ID
}
```

### ❌ Don't Use for Tracking/Analytics

```jsx
// ❌ WRONG
function Component() {
  const id = useId();
  trackEvent(id, 'click'); // Meaningless ID
}

// ✅ BETTER - Use meaningful identifiers
function Component() {
  trackEvent('signup-button', 'click');
}
```

## Comparison: useId vs Alternatives

| Method | SSR Safe | Unique | Stable | Best For |
|--------|----------|--------|--------|----------|
| `useId()` | ✅ Yes | ✅ Yes | ✅ Yes | Accessibility IDs |
| `Math.random()` | ❌ No | ✅ Yes | ❌ No | Never use |
| Manual counter | ❌ No | ⚠️ Maybe | ✅ Yes | Never use |
| Data ID | ✅ Yes | ✅ Yes | ✅ Yes | List keys |
| Static string | ✅ Yes | ❌ No | ✅ Yes | Single instances |

## Real-World Example: Complete Form

```jsx
function ContactForm() {
  const formId = useId();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [errors, setErrors] = useState({});
  
  const nameId = `${formId}-name`;
  const emailId = `${formId}-email`;
  const messageId = `${formId}-message`;
  
  return (
    <form>
      <div>
        <label htmlFor={nameId}>Name:</label>
        <input
          id={nameId}
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          aria-invalid={!!errors.name}
          aria-describedby={errors.name ? `${nameId}-error` : undefined}
        />
        {errors.name && (
          <span id={`${nameId}-error`} role="alert">
            {errors.name}
          </span>
        )}
      </div>
      
      <div>
        <label htmlFor={emailId}>Email:</label>
        <input
          id={emailId}
          type="email"
          value={formData.email}
          onChange={(e) => setFormData({...formData, email: e.target.value})}
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? `${emailId}-error` : undefined}
        />
        {errors.email && (
          <span id={`${emailId}-error`} role="alert">
            {errors.email}
          </span>
        )}
      </div>
      
      <div>
        <label htmlFor={messageId}>Message:</label>
        <textarea
          id={messageId}
          value={formData.message}
          onChange={(e) => setFormData({...formData, message: e.target.value})}
          aria-describedby={`${messageId}-hint`}
        />
        <span id={`${messageId}-hint`}>
          Maximum 500 characters
        </span>
      </div>
      
      <button type="submit">Send</button>
    </form>
  );
}
```

## Key Takeaways 💡

1. **Accessibility first** - Primarily for connecting labels, inputs, and ARIA attributes
2. **SSR compatible** - Same IDs on server and client
3. **No parameters** - Just call `useId()`
4. **Not for keys** - Use data IDs for list keys
5. **Unique per instance** - Each component gets its own ID
6. **Stable across renders** - ID doesn't change on re-render
7. **Use suffixes** - Create related IDs with `${id}-suffix`
8. **Top level only** - Can't call in loops or conditions

## Summary

**Use `useId()` when:**
- Connecting labels to inputs
- Adding ARIA relationships
- Creating accessible components
- Building reusable form components
- Need consistent IDs for SSR

**Don't use `useId()` for:**
- List keys (use data IDs)
- CSS class names
- Database identifiers
- Tracking/analytics IDs
- Elements that don't need IDs