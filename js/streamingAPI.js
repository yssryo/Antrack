const Stream_url = "https://www.sankavollerei.web.id";

async function fetchCache(url) {
  const cached = sessionStorage.getItem(url);
  if (cached) {
    console.log("loaded from cache:", url);
    return JSON.parse(cached);
  }
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const data = await res.json();
  sessionStorage.setItem(url, JSON.stringify(data));
  return data;
}

async function searchStreamingAnime(title) {
  const query = encodeURIComponent(title.trim());
  const json = await fetchCache(`${Stream_url}/anime/search/${query}`);
  console.log("search response: ", json);
  return json.data?.animeList || [];
}

async function getAnimeEpisodes(animeSlug) {
  const json = await fetchCache(`${Stream_url}/anime/anime/${animeSlug}`);
  console.log("anime detail response: ", json);
  return json.data?.episodeList || [];
}

async function getEpisodeServer(episodeSlug) {
  const json = await fetchCache(`${Stream_url}/anime/episode/${episodeSlug}`);
  console.log("episode response: ", json);
  return json.data;
}
async function gerServerEmbedUrl(serverId) {
  const json = await fetchCache(`${Stream_url}/anime/server/${serverId}`);
  console.log("server response: ", json);
  return json.data?.url || "";
}

async function playEpisode(episodeSlug) {
  const iframe = document.getElementById("video-player");
  const serverListEl = document.getElementById("server-list");
  serverListEl.innerHTML = "loading server....";
  

  const epData = await getEpisodeServer(episodeSlug);

  if (epData?.defaultStreamingurl) {
    iframe.src = epData.defaultStreamingurl;
  }

  serverListEl.innerHTML = "";
  const qualities = epData?.server?.qualities || [];

  qualities.forEach((q) => {
    (q.serverList || []).forEach((src) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = `${q.title} - ${src.title}`;
      btn.onclick = async () => {
        const embedUrl = await gerServerEmbedUrl(src.serverId);
        if (embedUrl) iframe.src = embedUrl;
      };
      serverListEl.appendChild(btn);
    });
  });
}

async function loadStreamByTitle(title) {
  const titleEl = document.getElementById("watch-title");
  const epListEl = document.getElementById("episode-list");
  titleEl.textContent = `Searching: ${title}...`;
  epListEl.innerHTML = "";

  const results = await searchStreamingAnime(title);
  
  console.log("full Search response: ", JSON.stringify(results, null, 2));


  if(results.length === 0) {
    titleEl.textContent = `no stream found for "${title}"`;
    return;
  }

  const match = results[0];
  titleEl.textContent = match.title || title;

  const episodes = await getAnimeEpisodes(match.animeId);
  
  console.log("episode response: ", episodes);
  console.log("first episode: ", episodes[0])

  if (episodes.length === 0) {
    epListEl.textContent = "no episodes found.";
    return;
  }

  
  episodes.forEach((ep) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = ep.title || `Ep ${ep.eps}`;
    btn.onclick = () => playEpisode(ep.episodeId);
    epListEl.appendChild(btn);
  });
  playEpisode(episodes[0].episodeId);
}

document.getElementById("test-stream-btn")?.addEventListener("click", () => {
    loadStreamByTitle("bocchi the rock").catch((err) => console.error("Stream error: ", err))
});

