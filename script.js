const inputData = document.getElementById('birthdate');
const botaoBuscar = document.getElementById('search-btn');
const container = document.getElementById('gallery');
const NASA_API_KEY = 'Zr5aVRIR9prTsXNmNABW6hKFa9PRAUTC9nIOnGpb'; 

botaoBuscar.addEventListener('click', async () => {
    const dataSelecionada = inputData.value;
    
    if (!dataSelecionada) {
        alert("Por favor, selecione uma data válida!");
        return;
    }
    
    // Mensagem de carregamento estática
    container.innerHTML = '<p style="color: #fff; text-align: center; font-size: 1.2rem;">🚀 Preparando motores... Buscando todas as fotos simultaneamente na NASA!</p>';

    const partes = dataSelecionada.split('-');
    const anoNasc = parseInt(partes[0]);
    const mesNasc = partes[1]; 
    const diaNasc = partes[2]; 

    const hoje = new Date();
    const anoAtual = hoje.getFullYear(); 
    const mesAtual = hoje.getMonth() + 1; 
    const diaAtual = hoje.getDate();

    let anoBaseCalculo = anoNasc;
    if (anoNasc < 1995) {
        alert("Mostrando registros a partir de 1995!");
        anoBaseCalculo = 1995;
    }

    let idadeLimite = anoAtual - anoBaseCalculo;
    if (mesAtual < parseInt(mesNasc) || (mesAtual === parseInt(mesNasc) && diaAtual < parseInt(diaNasc))) {
        idadeLimite--;
    }

    if (idadeLimite < 0) {
        container.innerHTML = '<p>Nenhuma imagem disponível!</p>';
        return;
    }

    // --- AQUI COMEÇA A MÁGICA DA VELOCIDADE ---
    
    // 1. Criamos uma lista de "promessas" (pedidos para a NASA)
    const promessasDaNasa = [];

    for (let i = 0; i <= idadeLimite; i++) {
        const anoLoop = anoBaseCalculo + i;
        const dataAniversario = `${anoLoop}-${mesNasc}-${diaNasc}`;
        const urlApi = `https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}&date=${dataAniversario}`;
        
        // Em vez de dar 'await' agora, nós apenas guardamos a promessa de busca
        promessasDaNasa.push(
            fetch(urlApi)
                .then(res => res.ok ? res.json() : null)
                .then(dados => dados ? { ...dados, anoLoop, idade: i } : null)
                .catch(() => null) // Se um ano falhar, não quebra os outros
        );
    }

    try {
        // 2. Dispara TODAS as requisições ao mesmo tempo! O código aguarda o grupo todo responder.
        const resultados = await Promise.all(promessasDaNasa);

        // 3. Juntamos o HTML de todas as imagens válidas na memória primeiro
        let htmlFinal = '';

        resultados.forEach(dados => {
            if (dados && dados.media_type === 'image') {
                htmlFinal += `
                    <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; max-width: 800px; margin: 40px auto; padding: 20px; background: #111; border-radius: 12px; box-shadow: 0 8px 24px rgba(0,0,0,0.5);">
                        <h2 style="color: #007BFF; margin-bottom: 15px; font-size: 2rem;">${dados.anoLoop} — ${dados.idade}º Aniversário</h2>
                        <img src="${dados.url}" alt="${dados.title}" style="width: 100%; max-height: 70vh; object-fit: contain; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.3);">
                        <h3 style="color: #fff; margin-top: 15px; font-size: 1.2rem; text-align: center;">${dados.title}</h3>
                    </div>
                `;
            }
        });

        // 4. Injeta tudo de uma única vez na tela. Acabou o "sube e desce"!
        if (htmlFinal === '') {
            container.innerHTML = '<p style="color: #fff;">Nenhuma imagem válida foi encontrada para essas datas.</p>';
        } else {
            container.innerHTML = htmlFinal;
        }

    } catch (erro) {
        console.error("Erro ao carregar a galeria", erro);
        container.innerHTML = '<p style="color: red;">Ocorreu um erro ao buscar os dados.</p>';
    }
});