// Adicionei o parâmetro rxId
function configurarBlocoDinamico(containerId, msgId, apenasMaiusculas, rxId) {
    const container = document.getElementById(containerId);
    const msgDiv = document.getElementById(msgId);
    
    // Captura os elementos do Raio-X
    const rxBox = document.getElementById(rxId);
    const rxConteudo = rxBox.querySelector('.rx-conteudo');

    // novos Campos
    container.addEventListener('keydown', function(event) {
        const target = event.target;
        
        if (target.tagName.toLowerCase() === 'input' && event.key === 'Enter') {
            event.preventDefault(); 
            
            if (target.value.trim() !== '') {
                const novoInput = document.createElement('input');
                novoInput.type = 'text';
                novoInput.placeholder = 'Confirme a sequência e aperte Enter';
                
                container.appendChild(novoInput);
                novoInput.focus();
                msgDiv.textContent = ""; 
                rxBox.classList.remove('ativo'); // Esconde o Raio-X ao criar campo novo
            }
        }
    });

    // Validação, Exclusão e Correção do Copiar/Colar
    container.addEventListener('input', function(event) {
        const inputs = container.querySelectorAll('input');
        const target = event.target;
        const inputOriginal = inputs[0]; 

        // 1. REGRA DE DELEÇÃO
        if (target !== inputOriginal && target.value === '') {
            const campoAnterior = target.previousElementSibling;
            target.remove(); 
            if (campoAnterior) {
                campoAnterior.focus(); 
            }
            msgDiv.textContent = ""; 
            rxBox.classList.remove('ativo'); // Esconde o Raio-X ao deletar
            return;
        }

        // 2. REGRA MAIÚSCULAS
        if (apenasMaiusculas && /[a-z]/.test(target.value)) {
            msgDiv.textContent = "Erro: Letra minúscula detectada. Somente maiúsculas!";
            msgDiv.className = "msg erro";
            
            // Ativa o Raio-X
            const letraErrada = target.value.match(/[a-z]/)[0];
            rxConteudo.innerHTML = `<strong>Erro de Formato:</strong><br>Letra minúscula detectada: <code>${letraErrada}</code>`;
            rxBox.classList.add('ativo');
            return;
        }

        if (target === inputOriginal) {
            if (apenasMaiusculas && !/[a-z]/.test(target.value)) {
                msgDiv.textContent = "";
                rxBox.classList.remove('ativo');
            }
            return;
        }

        // 3. COMPARAÇÃO COM CORREÇÃO DE CTRL+C / CTRL+V
        const valOriginal = inputOriginal.value.trim();
        const valAtual = target.value.trim();

        if (valAtual === '') {
            msgDiv.textContent = "";
            rxBox.classList.remove('ativo');
            return;
        }

        if (valOriginal === valAtual) {
            msgDiv.textContent = "✔ Códigos idênticos!";
            msgDiv.className = "msg sucesso";
            rxBox.classList.remove('ativo'); // Sucesso oculta o Raio-X
            
        } else if (valOriginal.startsWith(valAtual)) {
            msgDiv.textContent = "Digitando... (caminho correto)";
            msgDiv.className = "msg aviso";
            rxBox.classList.remove('ativo'); // Digitando certo oculta o Raio-X
            
        } else {
            msgDiv.textContent = "✖ Erro: As sequências não coincidem!";
            msgDiv.className = "msg erro";
            
            // Lógica do Raio-X (Encontrar a posição do erro)
            for (let i = 0; i < valAtual.length; i++) {
                if (valOriginal[i] !== valAtual[i]) {
                    if (valOriginal[i] === undefined) {
                        rxConteudo.innerHTML = `<strong>Tamanho excedido:</strong><br>A sequência original acabou, mas você digitou <code>${valAtual[i]}</code> a mais.`;
                    } else {
                        rxConteudo.innerHTML = `<strong>Divergência na posição ${i + 1}:</strong><br>Esperado: <code>${valOriginal[i]}</code><br>Digitado: <code>${valAtual[i]}</code>`;
                    }
                    rxBox.classList.add('ativo');
                    break;
                }
            }
        }
    });
}

// Inicialização lógica dos blocos (agora passando os IDs dos Raios-X)
configurarBlocoDinamico('container-guia', 'msg-guia', false, 'rx-guia');
configurarBlocoDinamico('container-senha', 'msg-senha', false, 'rx-senha');
configurarBlocoDinamico('container-matricula', 'msg-matricula', true, 'rx-matricula');

// Lógica botão clear
document.getElementById('btn-limpar').addEventListener('click', function() {
    // 1. Reseta os containers de input
    const containers = document.querySelectorAll('.inputs-container');
    containers.forEach(container => {
        const inputs = container.querySelectorAll('input');
        
        // Mantém apenas o primeiro campo (índice 0) e limpa o valor dele
        inputs[0].value = '';
        
        // Remove todos os outros campos que foram criados dinamicamente
        for (let i = 1; i < inputs.length; i++) {
            inputs[i].remove();
        }
    });

    // 2. Limpa todas as mensagens na tela
    const mensagens = document.querySelectorAll('.msg');
    mensagens.forEach(msg => {
        msg.textContent = '';
        msg.className = 'msg'; // Volta para a classe padrão sem cores de erro/sucesso
    });
    
    // 3. Esconde todos os Raios-X
    const raiosX = document.querySelectorAll('.raio-x');
    raiosX.forEach(rx => {
        rx.classList.remove('ativo');
    });
});