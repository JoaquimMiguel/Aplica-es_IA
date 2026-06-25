// Estado da Aplicação em Memória
let contacts = [];

// Mapeamento de Elementos do DOM
const contactForm = document.getElementById('contact-form');
const searchInput = document.getElementById('search-input');
const contactsList = document.getElementById('contacts-list');

// Foto de avatar padrão (placeholder em base64 SVG para evitar links externos quebrados)
const defaultAvatar = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iI2NjYyI+PHBhdGggZD0iTTEyIDJDMiAyIDIgMTIgMiAxMnMyIDEwIDEwIDEwIDEwLTEwIDEwLTEwUzIyIDIgMTIgMnptMCAzLjVjMi41IDAgNC41IDIgNC41IDQuNVMxNC41IDE0LjUgMTIgMTQuNWMtMi41IDAtNC41LTItNC41LTQuNVMyIDUuNSAxMiA1LjV6bTggMTMuNWMtMS0yLTMtMy41LTYtMy41cy01IDEuNS02IDMuNWMtMS4zLTEuNS0yLTMuNS0yLTUuNSAwLTUuNSA0LjUtMTAgMTAtMTBzMTAgNC41IDEwIDEwYy0uMSAyLjEtLjggNC0yLjEgNS41eiIvPjwvc3ZnPg==';

/**
 * Função responsável por criar o card do contato no DOM
 */
const renderContacts = (contactsToRender) => {
    contactsList.innerHTML = ''; // Limpa a lista antes de renderizar

    if (contactsToRender.length === 0) {
        contactsList.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">Nenhum contato encontrado.</p>';
        return;
    }

    contactsToRender.forEach(contact => {
        const card = document.createElement('div');
        card.className = 'contact-card';
        
        card.innerHTML = `
            <img src="${contact.photoUrl}" alt="Foto de ${contact.name}" class="contact-photo">
            <div class="contact-info">
                <h3>${contact.name}</h3>
                <p>📞 ${contact.phone}</p>
                ${contact.email ? `<p>✉️ ${contact.email}</p>` : ''}
            </div>
            <button class="btn-delete" onclick="removeContact('${contact.id}')">Remover</button>
        `;
        
        contactsList.appendChild(card);
    });
};

/**
 * Lida com o envio do formulário, valida os dados e processa o arquivo de foto
 */
const handleAddContact = (event) => {
    event.preventDefault(); // Evita o recarregamento da página

    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const email = document.getElementById('email').value.trim();
    const photoInput = document.getElementById('photo');

    // Guardrail: Verificação de segurança via JS (Complementar ao "required" do HTML)
    if (!name || !phone) {
        alert("Erro: O nome e o telefone são obrigatórios.");
        return;
    }

    // Função interna para finalizar a criação e atualizar o estado
    const finalizeContactCreation = (photoDataUrl) => {
        const newContact = {
            id: Date.now().toString(), // Gera um ID único baseado no timestamp
            name,
            phone,
            email,
            photoUrl: photoDataUrl
        };

        contacts.push(newContact); // Persistência em memória
        contactForm.reset();       // Limpa o formulário
        renderContacts(contacts);  // Atualiza a visualização
    };

    // Tratamento do FileReader para upload de foto local
    const photoFile = photoInput.files[0];
    if (photoFile) {
        const reader = new FileReader();
        reader.onload = (e) => {
            // e.target.result contém o arquivo em formato DataURL (Base64)
            finalizeContactCreation(e.target.result);
        };
        reader.readAsDataURL(photoFile);
    } else {
        // Se nenhuma foto for enviada, usa o avatar padrão
        finalizeContactCreation(defaultAvatar);
    }
};

/**
 * Remove um contato do Array com base no ID e re-renderiza a lista
 */
const removeContact = (idToRemove) => {
    // Filtra o array mantendo todos os contatos com ID diferente do alvo
    contacts = contacts.filter(contact => contact.id !== idToRemove);
    
    // Dispara a busca atual caso o usuário esteja apagando um contato enquanto filtra
    handleSearch(); 
};

/**
 * Filtra o array em tempo real e re-renderiza os cards
 */
const handleSearch = () => {
    const searchTerm = searchInput.value.toLowerCase().trim();
    
    const filteredContacts = contacts.filter(contact => 
        contact.name.toLowerCase().includes(searchTerm) || 
        contact.phone.includes(searchTerm)
    );

    renderContacts(filteredContacts);
};

// Listeners de Eventos
contactForm.addEventListener('submit', handleAddContact);
searchInput.addEventListener('input', handleSearch);

// Renderização inicial
renderContacts(contacts);