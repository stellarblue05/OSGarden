import React, { useRef, useState } from "react";
import PopUp from "../Component/Pop-up";
import { useLilumTheme } from "../Systems/Lilum/Theme";

const Music = (props) => {
  const { theme } = useLilumTheme();
  const [songId, setSongId] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef(null);

  const songs = [
    {
      name: "Cute Lofi",
      author: "ZephiraMusic",
      image: "",
      media: "/music/zephiramusic-cute-lofi-613381.mp3",
    },
    {
      name: "Cafe Music",
      author: "AurecTheme",
      image: "",
      media: "/music/aurec-cafe-music-604790.mp3",
    },
    {
      name: "No Copyright Jazz Elegant",
      author: "Waveloom",
      image: "",
      media: "/music/waveloom-no-copyright-jazz-elegant-525518.mp3",
    },
  ];

  const song = songs[songId];
  const mediaUrl = `${import.meta.env.BASE_URL}${song.media.replace(/^\//, "")}`;

  function selectSong(nextId) {
    const nextSongId = (nextId + songs.length) % songs.length;
    audioRef.current?.pause();
    setSongId(nextSongId);
    setCurrentTime(0);
    setDuration(0);
    setIsPlaying(false);
  }

  async function start() {
    const audio = audioRef.current;
    if (!audio) return;

    if (audio.paused) {
      try {
        await audio.play();
        setIsPlaying(true);
      } catch {
        setIsPlaying(false);
      }
    } else {
      audio.pause();
      setIsPlaying(false);
    }
  }

  function shuffle() {
    if (songs.length < 2) return;
    let nextId = songId;
    while (nextId === songId) {
      nextId = Math.floor(Math.random() * songs.length);
    }
    selectSong(nextId);
  }

  function seek(event) {
    const nextTime = Number(event.target.value);
    if (audioRef.current) audioRef.current.currentTime = nextTime;
    setCurrentTime(nextTime);
  }

  function restartTrack() {
    if (audioRef.current) audioRef.current.currentTime = 0;
    setCurrentTime(0);
  }

  function formatTime(time) {
    if (!Number.isFinite(time)) return "0:00";
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
  }

  return (
    <PopUp
      title="Music"
      {...props}
      style={{
        backgroundColor: theme.bg,
        color: theme.text,
        backdropFilter: "blur(5px)",
      }}
      handleStyle={{ color: theme.text }}
      bodyStyle="scroll-thin lilum-scroll"
    >
      <div className="body">
        <audio
          ref={audioRef}
          src={mediaUrl}
          onTimeUpdate={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onEnded={() => selectSong((songId + 1) % songs.length)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
        />

        {song.image ? (
          <img src={song.image} alt={`${song.name} cover`} />
        ) : (
          <div aria-hidden="true" className="music-cover">♫</div>
        )}
        <div className="item">
          <h3>{song.name}</h3>
          <p>{song.author}</p>

          <input
            type="range"
            className="bar"
            min="0"
            max={duration || 0}
            step="0.1"
            value={Math.min(currentTime, duration || 0)}
            onChange={seek}
            aria-label="Track position"
            disabled={!duration}
          />
          <div className="flex justify-between text-xs">
            <span>{formatTime(currentTime)}</span>
            <span>{formatTime(duration)}</span>
          </div>

          <div className="play">
            <button className="sml" onClick={shuffle} aria-label="Shuffle">
              <span className="material-symbols-outlined">shuffle</span>
            </button>
            <button onClick={() => selectSong(songId - 1)} aria-label="Previous song">
              <span className="material-symbols-outlined">skip_previous</span>
            </button>
            <button onClick={start} className="big" aria-label={isPlaying ? "Pause" : "Play"}>
              <span className="material-symbols-outlined">
                {isPlaying ? "pause" : "play_arrow"}
              </span>
            </button>
            <button onClick={() => selectSong(songId + 1)} aria-label="Next song">
              <span className="material-symbols-outlined">skip_next</span>
            </button>
            <button className="sml" onClick={restartTrack} aria-label="Restart track">
              <span className="material-symbols-outlined">replay</span>
            </button>
          </div>
        </div>
      </div>
    </PopUp>
  );
};

export default Music;
