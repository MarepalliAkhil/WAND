import { EffectEngine } from '../utils/EffectEngine';
import { fetchSpells, executeSpell } from './api';

export const spellService = {
  async getSpells() {
    return await fetchSpells();
  },

  async executeSpell(spellName, parameter = null) {
    return await executeSpell(spellName, parameter);
  },

  /**
   * Centralized spell execution service.
   * Handles both the backend API request and the frontend visual effects.
   */
  async castSpell(spellName, parameter = null) {
    console.log(`[SpellService] Casting spell: ${spellName}`);
    try {
      const result = await this.executeSpell(spellName, parameter);
      
      if (result && result.status === 'success') {
        // Trigger visual effect on frontend
        // result.description contains the action string (e.g., 'fx_rain')
        EffectEngine.execute(result.description, result.parameter);
        return result;
      } else {
        console.warn(`[SpellService] Spell execution failed or returned no result for: ${spellName}`);
        return result;
      }
    } catch (err) {
      console.error(`[SpellService] Critical error casting spell: ${err}`);
      throw err;
    }
  }
};
