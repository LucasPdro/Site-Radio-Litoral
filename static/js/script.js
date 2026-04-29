document.addEventListener("DOMContentLoaded", () => {
  // --- VARIÁVEIS GLOBAIS ---
  const audio = document.getElementById("radioPlayer");
  const playBtn = document.getElementById("masterPlay");
  const sliderVolume = document.getElementById("volume-control");
  const iconeVolume = document.getElementById("vol-icon");
  const strokes = document.querySelectorAll(".stroke");
  const nav = document.querySelector(".navbar");
  const menuToggle = document.getElementById("mobile-menu");
  const navLinksContainer = document.querySelector(".nav-links");
  const sections = document.querySelectorAll("section");
  const navLinks = document.querySelectorAll(".nav-links a");
  const tituloHero = document.getElementById("programacao-atual"); // Elemento do topo

  // 1. CONTROLE DO PLAYER (ÁUDIO E ANIMAÇÃO)
  if (playBtn) {
    playBtn.addEventListener("click", () => {
      const iconBtn = playBtn.querySelector("i");

      if (audio.paused) {
        audio
          .play()
          .then(() => {
            iconBtn.classList.replace("fa-play", "fa-pause");
            strokes.forEach((s) => s.classList.add("animate-wave"));
          })
          .catch((error) => {
            console.error("Erro ao tocar rádio:", error);
            alert("Não foi possível carregar o áudio. Verifique sua conexão.");
          });
      } else {
        audio.pause();
        iconBtn.classList.replace("fa-pause", "fa-play");
        strokes.forEach((s) => s.classList.remove("animate-wave"));

        // Reset do stream para evitar delay
        const currentSrc = audio.src;
        audio.src = "";
        audio.src = currentSrc;
      }
    });
  }

  // 2. CONTROLE DE VOLUME
  if (sliderVolume) {
    sliderVolume.addEventListener("input", (event) => {
      const valor = event.target.value;
      audio.volume = valor;

      if (valor == 0) {
        iconeVolume.className = "fas fa-volume-mute";
      } else if (valor < 0.5) {
        iconeVolume.className = "fas fa-volume-down";
      } else {
        iconeVolume.className = "fas fa-volume-up";
      }
    });
  }

  // 3. NAVBAR E SCROLL (Efeito Sticky e Active Link)
  window.addEventListener("scroll", () => {
    if (window.scrollY > 80) {
      nav.style.background = "#001429";
      nav.style.padding = "10px 8%";
      nav.style.boxShadow = "0 10px 30px rgba(0,0,0,0.3)";
    } else {
      nav.style.background = "rgba(0, 31, 63, 0.8)";
      nav.style.padding = "15px 8%";
      nav.style.boxShadow = "none";
    }

    let current = "";
    sections.forEach((section) => {
      const sectionTop = section.offsetTop;
      if (pageYOffset >= sectionTop - 120) {
        current = section.getAttribute("id");
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove("active");
      if (link.getAttribute("href").includes(current)) {
        link.classList.add("active");
      }
    });
  });

  // 4. MENU MOBILE (HAMBÚRGUER)
  if (menuToggle) {
    menuToggle.addEventListener("click", () => {
      navLinksContainer.classList.toggle("active");
      const icon = menuToggle.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-bars");
        icon.classList.toggle("fa-times");
      }
    });
  }

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      navLinksContainer.classList.remove("active");
      const icon = menuToggle ? menuToggle.querySelector("i") : null;
      if (icon) icon.classList.replace("fa-times", "fa-bars");
    });
  });


// 5. BUSCAR NOTÍCIAS AUTOMÁTICAS (EXTRAÇÃO REAL DE IMAGENS)
const newsContainer = document.getElementById("news-feed");
if (newsContainer) {
  const rssUrl = "https://news.google.com/rss/search?q=Pernambuco&hl=pt-BR&gl=BR&ceid=BR:pt-419";
  const apiUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(rssUrl)}`;

  fetch(apiUrl)
    .then((res) => res.json())
    .then((data) => {
      if (data.status === "ok") {
        newsContainer.innerHTML = "";
        
        // Imagens reserva caso a notícia realmente não tenha foto
        const backups = [
          "https://images.unsplash.com/photo-1585829365234-781f8c48460e?w=800",
          "https://images.unsplash.com/photo-1529243856184-fd5465488984?w=800",
          "https://images.unsplash.com/photo-1504711432869-efd597cdd042?w=800"
        ];

        data.items.slice(0, 3).forEach((item, index) => {
          const date = new Date(item.pubDate);
          const day = date.getDate();
          const month = date.toLocaleString("pt-BR", { month: "short" }).replace(".", "");

          // --- LÓGICA DE EXTRAÇÃO ---
          let thumb = "";
          
          // 1. Tenta pegar a imagem escondida no HTML da descrição
          const regexImg = /<img[^>]+src="([^">]+)"/;
          const match = item.description.match(regexImg);
          
          if (match && match[1]) {
            thumb = match[1]; // Achou a imagem no HTML!
          } else if (item.thumbnail) {
            thumb = item.thumbnail; // Usa o thumbnail da API
          } else {
            thumb = backups[index]; // Usa o backup
          }

          // Limpa o texto da descrição para não mostrar tags HTML no site
          const cleanDesc = item.description.replace(/<[^>]*>?/gm, "").substring(0, 100);

          const card = `
            <article class="news-card">
              <div class="news-img" 
                   style="background-image: url('${thumb}'), url('${backups[index]}'); 
                          background-size: cover; 
                          background-position: center;">
                <div class="news-date">${day} ${month}</div>
              </div>
              <div class="news-body">
                <span class="category">Pernambuco</span>
                <h3>${item.title}</h3>
                <p>${cleanDesc}...</p>
                <a href="${item.link}" target="_blank" class="read-more">
                  Ler notícia <i class="fas fa-plus"></i>
                </a>
              </div>
            </article>`;
          newsContainer.innerHTML += card;
        });
      }
    });
}
  // 6. LÓGICA "NO AR" AUTOMÁTICA (LISTA + TOPO)
  function atualizarProgramacao() {
    const agora = new Date();
    const diaSemana = agora.getDay();
    const horaAtual = agora.getHours() * 100 + agora.getMinutes();

    // Limpa destaques anteriores
    document
      .querySelectorAll(".active-now")
      .forEach((el) => el.classList.remove("active-now"));
    document.querySelectorAll(".on-air-badge").forEach((el) => el.remove());

    // Identifica qual card de dia usar
    let indiceCard = 0; // Seg-Sex
    if (diaSemana === 6)
      indiceCard = 1; // Sábado
    else if (diaSemana === 0) indiceCard = 2; // Domingo

    const cards = document.querySelectorAll(".schedule-day-card");
    if (cards[indiceCard]) {
      const itens = cards[indiceCard].querySelectorAll(".schedule-list li");
      let itemAtivo = null;

      itens.forEach((item, index) => {
        const horaItem = parseInt(
          item.querySelector(".time").innerText.replace(":", ""),
        );
        let horaProximo = 2400;

        if (itens[index + 1]) {
          horaProximo = parseInt(
            itens[index + 1].querySelector(".time").innerText.replace(":", ""),
          );
        }

        if (horaAtual >= horaItem && horaAtual < horaProximo) {
          itemAtivo = item;
        }
      });

      if (itemAtivo) {
        // 1. Atualiza a lista de programação (estilo e badge)
        itemAtivo.classList.add("active-now");
        const badge = document.createElement("span");
        badge.className = "on-air-badge";
        badge.innerHTML = 'No Ar <i class="fas fa-satellite-dish"></i>';
        itemAtivo.appendChild(badge);

        // 2. EXTRAI O NOME E ATUALIZA O TOPO (HERO)
        const nomeShow = itemAtivo.querySelector(".show").innerText;
        if (tituloHero) {
          tituloHero.innerText = nomeShow;
        }

        // 3. Scroll suave na lista
       // itemAtivo.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  }

  // Inicializa a programação e atualiza a cada 30 segundos
  atualizarProgramacao();
  setInterval(atualizarProgramacao, 30000);
});
