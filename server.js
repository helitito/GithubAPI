const express = require('express');
const axios = require('axios');
require('dotenv').config();

const app = express();
const PORT = 3000;

// Página inicial com botão de login
app.get('/', (req, res) => {
    res.send(`
    <h2>Login com GitHub</h2>
    <a href="https://github.com/login/oauth/authorize?client_id=${process.env.GITHUB_CLIENT_ID}">Entrar com GitHub</a>
  `);
});

// Callback do GitHub
app.get('/callback', async (req, res) => {
    const code = req.query.code;

    try {
        // Troca o código por um token
        const tokenResponse = await axios.post(
            'https://github.com/login/oauth/access_token',
            {
                client_id: process.env.GITHUB_CLIENT_ID,
                client_secret: process.env.GITHUB_CLIENT_SECRET,
                code,
            },
            {
                headers: { Accept: 'application/json' },
            }
        );

        const accessToken = tokenResponse.data.access_token;

        // Busca dados do usuário
        const userResponse = await axios.get('https://api.github.com/user', {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        const user = userResponse.data;

        res.send(`
      <h2>Bem-vindo, ${user.login}!</h2>
      <img src="${user.avatar_url}" width="100" />
      <p>Nome: ${user.name}</p>
      <p>Bio: ${user.bio}</p>
      <p>Repositórios públicos: ${user.public_repos}</p>
    `);
    } catch (error) {
        res.send('Erro ao autenticar com GitHub');
    }
});

app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
});
