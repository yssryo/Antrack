// async function loadAnime() {
//     const url = "https://api.jikan.moe/v4/anime/52991";
//     const urlstatistic = "https://api.jikan.moe/v4/anime/52991/statistics";
//     fetch(url)
//     .then(response => response.json())
//     .then(responseObj => {
//         const anime = responseObj.data;
//         const linkImg = anime.images.jpg.image_url;
//         const title   = anime.title;
//         const card    = document.getElementById("animeCard");
//         card.innerHTML = `
//         <h2>${title}</h2>
//         <img src="${linkImg}" alt="Poster ${title}" width="auto">
//         <div id="statBox">loading statistic...</div>
//         `;

//         return fetch(urlstatistic)
//     })
//         .then(response => response.json())
//         .then(responseObj => {
//             const statistics = responseObj.data;
//             const viewer     = statistics.watching;
//             const total      = statistics.total;
    
//             const scoreArray = statistics.scores[9];

//             const statBox = document.getElementById("statBox");

//             statBox.innerHTML = `
//             <p><strong>current viewer:</strong> ${viewer.toLocaleString()} people</p>
//             <p><strong>total viewer:</strong> ${total.toLocaleString()} people</p>
//             <h4>skor</h4>
//             <li>${scoreArray.score} ${scoreArray.percentage}%</li>
//             `;
//         })

//     .catch(error => console.error("ada yang salah:", error));

// };



const API_url = `https://api.tenrai.org/v1/`

function loadAnime() {
  const inputEL = document.getElementById("searching");
  const resultBox = document.getElementById("result");

  if(!inputEL || !resultBox) {
    console.error("missing #searching or #result in html");
    return;
  }
  const keyWord = inputEL.value.trim();
    if(!keyWord) {
        alert("apa yang harus di cari?");
        return;
    }

    const urlOverall   = `${API_url}anime?q=${encodeURIComponent(keyWord)}&limit=5`;

  fetch(urlOverall) 
    .then(response => response.json())
        .then(responseObj => { 
           const animeList = responseObj.data; 
            if(!animeList || animeList.length === 0) {
                    resultBox.innerHTML = "<h1>your anime not found</h1>";
                    return;
                }

            const anime     = animeList[0];
            const animeId   = anime.mal_id;
            const title     = anime.title;
            const synopsis  = anime.synopsis;
            const linkImg   = anime.images?.jpg?.large_image_url || anime.images?.jpg?.image.url;
      resultBox.innerHTML = `
        <div class="container-anime">
        <img src="${linkImg}" alt="Poster ${title}" class="poster-anime">
        <h2 class="title-anime">${title}</h2>
        <h1 class="synopsis-anime">${synopsis}</h1>
        <div id="statBox">loading....</div>
        </div>
      `;
        return fetch(`${API_url}anime/${animeId}/statistics`)
          .then(response => {
           if (!response.ok) throw new Error(`HTTPS error: ${response.status}`);
             return response.json();
            })
    })
      .then(responseObj => {
        console.log("Isi Respon Statistik:", responseObj);
          const statistic     = responseObj.data || {};
          const viewer        = statistic.watching || 0;
          const total         = statistic.total || 0;
          const statBox       = document.getElementById("statBox");
        if(!statBox)return;
          const scoreArray    = statistic?.scores?.find(item => item.score === 10);
          let textScore = scoreArray
            ?`<ul>score: <br>${scoreArray.score}<br> ${scoreArray.votes.toLocaleString()} user</ul>`
            : `<ul>Belum ada data rating (anime belum rilis/belum dinilai)</ul>`;
        statBox.innerHTML = 
        `
        <p><strong>current viewer:</strong> ${viewer.toLocaleString()} user</p>
        <p><strong>total viewer:</strong> ${total.toLocaleString()} user</p>
        ${textScore}
        `;
    })
    .catch(error => console.error("something went wrong u know?:", error));
};
