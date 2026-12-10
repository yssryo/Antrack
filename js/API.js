const delay = ms => new Promise((resolve) => setTimeout(resolve, ms));
const Base_API = `https://api.tenrai.org/v1/`
const Base_API_Jikan = `https://api.jikan.moe/v4/`


function loadAnimeTop() {
    const urlTop = `${Base_API}top/anime`
    fetch(urlTop)
    .then(response => response.json())
    .then(responseObj => {
        const topTen = responseObj.data ? responseObj.data.slice(0, 12) : [];
        showToPage(topTen);
    })
    .catch(error => console.error("something went wrong:", error))
}

function showToPage(animeList) {
    const container = document.getElementById('card-topA')
    if(!container) return;
    let contentHtml= "";
    
    animeList.forEach(anime => {
        contentHtml += 
        `
        <div class="anime-card">
            <a href="${anime.url}" class="image-link">
            <img src="${anime.images.jpg.large_image_url}" alt="${anime.title}" class="card-image"></img>
            </a>
            <div class="text-wrapper">
            <h1 class="anime-title">${anime.title_english}</h1>
            <p class="anime-score" style="text-align: center;">${anime.score || `N/A`}</p>
            </div>
        </div>
        `;
    })
    container.innerHTML = contentHtml;
}

document.addEventListener(`DOMContentLoaded`, async () => {
    loadAnimeTop();
    await delay(500);
    LoadAnimeUpcoming();
});




async function LoadAnimeUpcoming(upcoming) {
    const urlUpcoming = `${Base_API}seasons/upcoming`;
    try {
        const response = await fetch(urlUpcoming);
        if (!response.ok) {
            throw new Error(`something went wrong:, ${response.status}`);
        }
        const responseObj = await response.json();
        const animeComingSoon = responseObj.data ? responseObj.data.slice(0, 5) : [];
        console.log("upcoming anime:", animeComingSoon);

    }
    catch (error) {
        console.error("something went wrong:", error.message);
    };
};

LoadAnimeUpcoming();