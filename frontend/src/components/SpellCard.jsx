import React from 'react';

const SpellCard = ({ spell, onExecute, onClick }) => {
  return (
    <div className="spell-card" onClick={onClick}>
      <div className="spell-card-header">
        <span className="spell-category">{spell.category}</span>
      </div>
      <h3 className="spell-name">{spell.name}</h3>
      <p className="spell-description">{spell.description}</p>
      <div className="spell-footer">
        <button 
          className="spell-btn"
          onClick={(e) => {
            e.stopPropagation();
            onExecute(spell.name);
          }}
        >
          Incantate
        </button>
      </div>
    </div>
  );
};

export default SpellCard;
