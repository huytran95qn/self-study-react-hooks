## useEffect(setup, dependencies?) 
1. Setup: The function with your Effect’s logic. Your setup function may also optionally return a cleanup function.
2. dependencies: 
The list of all reactive values referenced inside of the setup code. Reactive values include props, state, and all the variables and functions declared directly inside your component body.
The list of dependencies must have a constant number of items and be written inline like [dep1, dep2, dep3]. React will compare each dependency with its previous value using the Object.is comparison. If you omit this argument, your Effect will re-run after every re-render of the component.

Note:
1. useEffect is a Hook, so you can only call it at the top level of your component or your own Hooks
2. If you’re not trying to synchronize with some external system, you probably don’t need an Effect.
3. When Strict Mode is on, React will run one extra development-only setup+cleanup cycle before the first real setup. 
4. If some of your dependencies are objects or functions defined inside the component, there is a risk that they will cause the Effect to re-run more often than needed. To fix this, remove unnecessary object and function dependencies. You can also extract state updates and non-reactive logic outside of your Effect.
5. If your Effect wasn’t caused by an interaction (like a click), React will generally let the browser paint the updated screen first before running your Effect. If your Effect is doing something visual (for example, positioning a tooltip), and the delay is noticeable (for example, it flickers), replace useEffect with useLayoutEffect.
6. If your Effect is caused by an interaction (like a click), React may run your Effect before the browser paints the updated screen. This ensures that the result of the Effect can be observed by the event system. Usually, this works as expected
7. Effects only run on the client. They don’t run during server rendering.

## Troubleshooting 
1. My Effect runs twice when the component mounts 
2. My Effect runs after every re-render 
3. My Effect keeps re-running in an infinite cycle 
4. My cleanup logic runs even though my component didn’t unmount 
5. My Effect does something visual, and I see a flicker before it runs 