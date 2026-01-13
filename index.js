const { default: makeWASocket, DisconnectReason, useMultiFileAuthState } = require('@whiskeysockets/baileys');
const qrcode = require('qrcode-terminal');

async function connectToWhatsApp() {
    const { state, saveCreds } = await useMultiFileAuthState('auth_info_botid');
    
    const sock = makeWASocket({
        auth: state,
        printQRInTerminal: true
    });

    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if(connection === 'close') {
            const shouldReconnect = (lastDisconnect.error)?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('Connexion fermée:', lastDisconnect.error, 'Reconnexion:', shouldReconnect);
            if(shouldReconnect) connectToWhatsApp();
        } else if(connection === 'open') {
            console.log('✅ Bot WhatsApp CONNECTÉ !');
        }
    });

    sock.ev.on('creds.update', saveCreds);

    sock.ev.on('messages.upsert', async (m) => {
        const msg = m.messages[0];
        if (!msg.key.fromMe && m.type === 'notify') {
            const from = msg.key.remoteJid;
            const text = msg.message?.conversation || msg.message?.extendedTextMessage?.text || '';
            
            console.log('📩 Message reçu:', text);

            if(text === '!ping') await sock.sendMessage(from, { text: '🏓 PONG !' });
            else if(text === '!menu') await sock.sendMessage(from, { text: '*🤖 BOT GOWNA65 !*\n\n• !ping\n• !menu\n• !score' });
            else if(text === '!score') await sock.sendMessage(from, { text: '🎮 Score: 1000⭐' });
            else await sock.sendMessage(from, { text: '❓ !menu pour commandes' });
        }
    });
}

console.log('🚀 Bot WhatsApp...');
connectToWhatsApp();
