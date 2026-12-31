import server from './src/app.js'
import { config } from './src/config/config.js';
import connectionDatabase from './src/db/db.js';

connectionDatabase()

server.listen(config.PORT, async () => {
    console.log(`Server is running on port ${config.PORT}`)

    try {
        await import('./src/workers/email.worker.js'); // apne actual worker file path se match kar lena
        console.log('Email worker started');
    } catch (err) {
        console.error('Failed to start email worker:', err.message);
    }
})