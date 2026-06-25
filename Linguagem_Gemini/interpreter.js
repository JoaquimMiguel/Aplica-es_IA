class DrawLangInterpreter {
    constructor(canvasId, consoleId) {
        this.canvas = document.getElementById(canvasId);
        this.ctx = this.canvas.getContext('2d');
        this.consoleElement = document.getElementById(consoleId);
        
        // Estado interno do cursor da linguagem
        this.cursorX = 0;
        this.cursorY = 0;
        
        this.resetState();
    }

    resetState() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        this.ctx.strokeStyle = '#000000';
        this.ctx.fillStyle = '#000000';
        this.ctx.lineWidth = 2;
        this.cursorX = 0;
        this.cursorY = 0;
        this.consoleElement.innerHTML = '';
    }

    printConsole(message, type = 'info') {
        const line = document.createElement('div');
        line.classList.add('log-line');
        if (type === 'error') line.classList.add('log-error');
        if (type === 'success') line.classList.add('log-success');
        
        line.textContent = message;
        this.consoleElement.appendChild(line);
        this.consoleElement.scrollTop = this.consoleElement.scrollHeight;
    }

    execute(sourceCode) {
        this.resetState();
        const lines = sourceCode.split('\n');
        this.printConsole('Iniciando compilação e execução...', 'info');

        for (let i = 0; i < lines.length; i++) {
            const currentLineNumber = i + 1;
            const sanitizedLine = lines[i].trim();

            // Ignora linhas vazias ou comentários estruturais
            if (sanitizedLine === '' || sanitizedLine.startsWith('#')) {
                continue;
            }

            // Análise Léxica Elementar (Tokenização por espaços primitivos)
            const tokens = sanitizedLine.split(/\s+/);
            const command = tokens[0].toUpperCase();
            const args = tokens.slice(1);

            try {
                this.evaluateCommand(command, args);
            } catch (error) {
                this.printConsole(`[Erro Semântico] Linha ${currentLineNumber}: ${error.message}`, 'error');
                return; // Early return para evitar execução de estado corrompido
            }
        }

        this.printConsole('Execução concluída com sucesso sem falhas de runtime.', 'success');
    }

    evaluateCommand(command, args) {
        switch (command) {
            case 'COR':
                if (!args[0]) throw new Error("O comando 'COR' necessita de um parâmetro de especificação (ex: red, #ffffff).");
                this.ctx.strokeStyle = args[0];
                this.ctx.fillStyle = args[0];
                break;

            case 'MOVER':
                if (args.length < 2) throw new Error("O comando 'MOVER' requer coordenadas completas cartesianas [X] e [Y].");
                const moveX = parseFloat(args[0]);
                const moveY = parseFloat(args[1]);
                if (isNaN(moveX) || isNaN(moveY)) throw new Error("Argumentos não numéricos passados para a instrução 'MOVER'.");
                
                this.cursorX = moveX;
                this.cursorY = moveY;
                break;

            case 'LINHA':
                if (args.length < 2) throw new Error("O comando 'LINHA' requer coordenadas completas de destino [X] e [Y].");
                const targetX = parseFloat(args[0]);
                const targetY = parseFloat(args[1]);
                if (isNaN(targetX) || isNaN(targetY)) throw new Error("Argumentos não numéricos passados para a instrução 'LINHA'.");

                this.ctx.beginPath();
                this.ctx.moveTo(this.cursorX, this.cursorY);
                this.ctx.lineTo(targetX, targetY);
                this.ctx.stroke();

                // Atualização do estado do ponteiro após o traçado escalar
                this.cursorX = targetX;
                this.cursorY = targetY;
                break;

            case 'CIRCULO':
                if (!args[0]) throw new Error("O comando 'CIRCULO' necessita do valor numérico correspondente ao raio.");
                const radius = parseFloat(args[0]);
                if (isNaN(radius) || radius <= 0) throw new Error("O raio de uma circunferência precisa ser um número real positivo.");

                this.ctx.beginPath();
                this.ctx.arc(this.cursorX, this.cursorY, radius, 0, 2 * Math.PI);
                this.ctx.stroke();
                break;

            case 'LIMPAR':
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                this.cursorX = 0;
                this.cursorY = 0;
                break;

            default:
                throw new Error(`Instrução tokenizada desconhecida ou inválida: '${command}'.`);
        }
    }
}

// Inicialização e Vinculação de Eventos ao Ciclo de Vida da Aplicação
document.addEventListener('DOMContentLoaded', () => {
    const interpreter = new DrawLangInterpreter('outputCanvas', 'appConsole');

    // Script Inicial de Demonstração
    document.getElementById('codeEditor').value = 
`# Criando composição geométrica básica
COR #2563eb
MOVER 50 50
LINHA 350 50
LINHA 350 350
LINHA 50 350
LINHA 50 50

# Elemento interno
COR #db2777
MOVER 200 200
CIRCULO 75`;

    document.getElementById('btnRun').addEventListener('click', () => {
        const sourceCode = document.getElementById('codeEditor').value;
        interpreter.execute(sourceCode);
    });

    document.getElementById('btnClear').addEventListener('click', () => {
        interpreter.resetState();
        document.getElementById('codeEditor').value = '';
    });
});