import { useEffect, useState } from "react";

function createConnection(serverUrl: string) {
    return {
        connect() {
            console.log('✅ Connecting to "' + serverUrl + '...');
        },
        disconnect() {
            console.log('❌ Disconnected from "' + serverUrl);
        }
    };
}

export function UseEffectExample() {
    const [serverUrl, setServerUrl] = useState('https://localhost:1234');
    
    useEffect(() => {
        const connection = createConnection(serverUrl);
        connection.connect();

        return () => {
            connection.disconnect();
        }
    }, [serverUrl]);

    return (
        <>
            <label>
                Server URL:{' '}
                <input
                value={serverUrl}
                onChange={e => setServerUrl(e.target.value)}
                />
            </label>
            <h1>Welcome to the {serverUrl} room!</h1>
        </>
    ) 
}