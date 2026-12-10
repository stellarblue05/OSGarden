import React, { useRef, useState } from "react";
import PopUp from "../Component/Pop-up";
import { useLilumTheme } from "../Systems/Lilum/Theme";

const Music = (props) => {
  const { theme } = useLilumTheme();
  const [songId, setSongId] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [spotifyUrl, setSpotifyUrl] = useState("");
  const [spotifyEmbed, setSpotifyEmbed] = useState("");
  const [spotifyError, setSpotifyError] = useState("");
  const audioRef = useRef(null);
  const barRef = useRef(null);

  const songs = [
    {
      name: "Cute Lofi",
      author: "ZephiraMusic",
      image:
        "https://cdn.pixabay.com/photo/2017/12/27/19/19/coffee-3043424_1280.jpg",
      media: "/music/zephiramusic-cute-lofi-613381.mp3",
    },
    {
      name: "Cafe Music",
      author: "AurecTheme",
      image:
        "https://cdn.pixabay.com/photo/2024/02/25/13/30/coffee-8595772_1280.jpg",
      media: "/music/aurec-cafe-music-604790.mp3",
    },
    {
      name: "No Copyright Jazz Elegant",
      author: "Waveloom",
      image:
        "https://cdn.pixabay.com/photo/2018/07/10/01/37/book-3527706_1280.jpg",
      media: "/music/waveloom-no-copyright-jazz-elegant-525518.mp3",
    },
  ];

  const song = songs[songId];

  function start() {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      audio.play().catch(() => setIsPlaying(false));
      setIsPlaying(true);
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }

  function selectSong(nextId) {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }

    setSongId((nextId + songs.length) % songs.length);
    setIsPlaying(false);
    setDuration(0);
    barRef.current.value = 0;
  }

  function prevSong() {
    selectSong(songId - 1);
  }

  function nextSong() {
    selectSong(songId + 1);
  }

  function shuffle() {
    let nextId = songId;
    while (nextId === songId) {
      nextId = Math.floor(Math.random() * songs.length);
    }
    selectSong(nextId);
  }

  function barcurrent(event) {
    if (audioRef.current) {
      audioRef.current.currentTime = Number(event.target.value);
    }
  }

  function addSpotifyLink(event) {
    event.preventDefault();
    setSpotifyError("");

    try {
      const url = new URL(spotifyUrl.trim());
      const supportedTypes = new Set([
        "track",
        "album",
        "playlist",
        "artist",
        "episode",
        "show",
      ]);
      const parts = url.pathname.split("/").filter(Boolean);
      const typeIndex = parts.findIndex((part) => supportedTypes.has(part));
      const type = parts[typeIndex];
      const id = parts[typeIndex + 1];

      if (url.hostname !== "open.spotify.com" || !type || !id) {
        throw new Error(
          "Paste a Spotify track, album, playlist, artist, show, or episode link.",
        );
      }

      setSpotifyEmbed(`https://open.spotify.com/embed/${type}/${id}`);
    } catch (error) {
      setSpotifyError(
        error instanceof TypeError
          ? "Paste a valid Spotify link."
          : error.message,
      );
    }
  }

  return (
    <PopUp
      title="Music"
      {...props}
      style={{
        backgroundColor: `color-mix(in srgb, ${theme.sec} 75%, transparent)`,
        color: theme.text,
        backdropFilter: " blur(10px)  saturate(125%)  brightness(100%)",
      }}
      handleStyle={{
        color: theme.text,
      }}
      bodyStyle="scroll-thin lilum-scroll"
    >
      <div className="flex center">
        <audio
          ref={audioRef}
          src={`${import.meta.env.BASE_URL}${song.media.replace(/^\//, "")}`}
          onEnded={nextSong}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onLoadedMetadata={(event) =>
            setDuration(event.currentTarget.duration)
          }
          onTimeUpdate={(event) => {
            if (barRef.current) {
              barRef.current.value = event.currentTarget.currentTime;
            }
          }}
        />

        {
          <img
            src={song.image ?? "/pfp/images.png"}
            alt="Audio"
            className="h-21 w-21 rounded-lg m-2"
          />
        }

        <div className="poppins">
          <div className="flex flex-col">
            <p className="text-[16px] font-bold">{song.name}</p>
            <p className="text-[14px] opacity-70 font-light">{song.author}</p>
          </div>

          <input
            type="range"
            className="bar [&::-webkit-slider-thumb]:hidden [&::-moz-range-thumb]:hidden"
            ref={barRef}
            min="0"
            max={duration}
            step="0.1"
            onChange={barcurrent}
            style={{ accentColor: theme.color }}
          />

          <div className="play">
            <button className="sml" onClick={shuffle}>
              <span className="material-symbols-outlined">shuffle</span>
            </button>
            <button onClick={prevSong}>
              <span className="material-symbols-outlined">skip_previous</span>
            </button>
            <button onClick={start} className="big">
              <span className="material-symbols-outlined">
                {isPlaying ? "pause" : "play_arrow"}
              </span>
            </button>
            <button onClick={nextSong}>
              <span className="material-symbols-outlined">skip_next</span>
            </button>
            <button
              className="sml"
              onClick={() => {
                if (audioRef.current) audioRef.current.currentTime = 0;
              }}
            >
              <span className="material-symbols-outlined">repeat</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-4 px-3 pb-3">
        <form
          onSubmit={addSpotifyLink}
          className="flex flex-wrap items-center gap-2"
        >
          <input
            type="url"
            value={spotifyUrl}
            onChange={(event) => setSpotifyUrl(event.target.value)}
            placeholder="Paste a Spotify song or playlist link"
            aria-label="Spotify link"
            className="min-w-0 flex-1 rounded-lg border border-current/20 bg-transparent px-3 py-2"
          />
          <button
            type="submit"
            className="rounded-lg px-3 py-2"
            style={{ backgroundColor: theme.color }}
          >
            Add
          </button>
        </form>
        {spotifyError && (
          <p role="alert" className="mt-2 text-sm">
            {spotifyError}
          </p>
        )}
        {spotifyEmbed && (
          <iframe
            title="Spotify player"
            src={spotifyEmbed}
            width="100%"
            height="152"
            className="mt-3 rounded-xl"
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        )}
      </div>
    </PopUp>
  );
};

export default Music;
