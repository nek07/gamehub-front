import React from 'react';
import { Link } from 'react-router-dom';
import { Calendar, User } from 'lucide-react';
import '../../styles/game-card.css';

export const GameCard = ({ game }) => {
  return (
    <Link
      to={`/games/${game.id}`}
      className="game-card-link"
    >
      <div className="game-card-content">
        <h3 className="game-card-title">{game.title}</h3>
        
        <p className="game-card-description">
          {game.description}
        </p>
        
        <div className="game-card-info">
          <div className="game-card-info-item">
            <Calendar className="icon" />
            <span>{game.release_year}</span>
          </div>
          
          {game.owner && (
            <div className="game-card-info-item">
              <User className="icon" />
              <span>{game.owner.username || 'Unknown'}</span>
            </div>
          )}
        </div>
        
        {game.genres && game.genres.length > 0 && (
          <div className="game-card-genres">
            {game.genres.slice(0, 3).map((genre) => (
              <span
                key={genre.id}
                className="game-card-genre-badge"
              >
                {genre.name}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
};