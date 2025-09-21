import InvalidParametersError, {
  GAME_FULL_MESSAGE,
  GAME_NOT_IN_PROGRESS_MESSAGE,
  MOVE_NOT_YOUR_TURN_MESSAGE,
  PLAYER_ALREADY_IN_GAME_MESSAGE,
  PLAYER_NOT_IN_GAME_MESSAGE,
  GAME_OVER_MESSAGE,
} from '../../lib/InvalidParametersError';
import {
  GameMove,
  QuantumTicTacToeGameState,
  QuantumTicTacToeMove,
} from '../../types/CoveyTownSocket';
import Game from './Game';
import TicTacToeGame from './TicTacToeGame';
import Player from '../../lib/Player';

/**
 * A QuantumTicTacToeGame is a Game that implements the rules of the Tic-Tac-Toe variant described at https://www.smbc-comics.com/comic/tic.
 * This class acts as a controller for three underlying TicTacToeGame instances, orchestrating the "quantum" rules by taking
 * the role of the monitor.
 */
export default class QuantumTicTacToeGame extends Game<
  QuantumTicTacToeGameState,
  QuantumTicTacToeMove
> {
  private _games: { A: TicTacToeGame; B: TicTacToeGame; C: TicTacToeGame };

  private _xScore: number;

  private _oScore: number;

  private _moveCount: number;

  private _completedBoards: string[] = [];

  public turn: 'X' | 'O';

  public constructor() {
    // TODO: implement me
    super({
      moves: [],
      xScore: 0,
      oScore: 0,
      publiclyVisible: {
        A: [
          [false, false, false],
          [false, false, false],
          [false, false, false],
        ],
        B: [
          [false, false, false],
          [false, false, false],
          [false, false, false],            
        ],
        C: [
          [false, false, false],
          [false, false, false],
          [false, false, false],            
        ],
      },
      status: 'WAITING_TO_START'
    });

    this._games = {
      A: new TicTacToeGame(),
      B: new TicTacToeGame(),
      C: new TicTacToeGame(),
    };
    this._xScore = 0;
    this._oScore = 0;
    this._moveCount = 0;
    this.turn = 'X';
  }

  protected _join(player: Player): void {
    // TODO: implement me
    if (this.state.x === player.id || this.state.o === player.id) {
      throw new InvalidParametersError(PLAYER_ALREADY_IN_GAME_MESSAGE);
    }

    if (!this.state.x) {
      this.state = {
        ...this.state,
        x: player.id,
      };
    } else if (!this.state.o) {
      this.state = {
        ...this.state,
        o: player.id,
      };
    } else {
      throw new InvalidParametersError(GAME_FULL_MESSAGE);
    }

    if (this.state.x && this.state.o) {
      this.state = {
        ...this.state,
        status: 'IN_PROGRESS',
      };
    }

    // The player must also join each subgame
    this._games.A.join(player);
    this._games.B.join(player);
    this._games.C.join(player);
  }

  protected _leave(player: Player): void {
    // TODO: implement me
    this._games.A.leave(player);
    this._games.B.leave(player);
    this._games.C.leave(player);

    if (this.state.x !== player.id && this.state.o !== player.id) {
      throw new InvalidParametersError(PLAYER_NOT_IN_GAME_MESSAGE);
    }
    // Handles case where the game has not started yet
    if (this.state.o === undefined) {
      this.state = {
        moves: [],
        xScore: 0,
        oScore: 0,
        publiclyVisible: {
          A: [
            [false, false, false],
            [false, false, false],
            [false, false, false],
          ],
          B: [
            [false, false, false],
            [false, false, false],
            [false, false, false],            
          ],
          C: [
            [false, false, false],
            [false, false, false],
            [false, false, false],            
          ],
        },
        status: 'WAITING_TO_START',
      };
      this.turn = 'X';

      return;
    }
    if (this.state.x === player.id) {
      this.state = {
        ...this.state,
        status: 'OVER',
        winner: this.state.o,
      };
    } else {
      this.state = {
        ...this.state,
        status: 'OVER',
        winner: this.state.x,
      };
    }
  }

  /**
   * Checks that the given move is "valid": that the it's the right
   * player's turn, that the game is actually in-progress, etc.
   * @see TicTacToeGame#_validateMove
   */
  private _validateMove(move: GameMove<QuantumTicTacToeMove>): void {
    // TODO: implement me
    // A move is valid if the selected board is playable
    if (this._games[move.move.board].state.status === 'OVER'){
      throw new InvalidParametersError(GAME_OVER_MESSAGE);
    }

    // A move is only valid if it is the player's turn
    if (move.move.gamePiece === 'X' && this.turn === 'O') {
      throw new InvalidParametersError(MOVE_NOT_YOUR_TURN_MESSAGE);
    } else if (move.move.gamePiece === 'O' && this.turn === 'X') {
      throw new InvalidParametersError(MOVE_NOT_YOUR_TURN_MESSAGE);
    }

    // A move is valid only if game is in progress
    if (this.state.status !== 'IN_PROGRESS') {
      throw new InvalidParametersError(GAME_NOT_IN_PROGRESS_MESSAGE);
    }
  }

  public applyMove(move: GameMove<QuantumTicTacToeMove>): void {
    this._validateMove(move);

    // TODO: implement the guts of this method
    let occupied: boolean = false;
    for (const m of this.state.moves) {
      if (m.col === move.move.col && m.row === move.move.row && m.board === move.move.board) {
        occupied = true;
        this.state.publiclyVisible[move.move.board][move.move.row][move.move.col] = true;
        break;
      }
    }

    if (move.move.board === 'A' && !this._completedBoards.includes('A')) {
      if (!occupied){
        this._games.A.turn = this.turn;
        this._games.A.applyMove(move);
      }
    } else if (move.move.board === 'B' && !this._completedBoards.includes('B')) {
      if (!occupied){
        this._games.B.turn = this.turn;
        this._games.B.applyMove(move);
      }
    } else if (move.move.board === 'C' && !this._completedBoards.includes('C')) {
      if (!occupied){
        this._games.C.turn = this.turn;
        this._games.C.applyMove(move);
      }
    }
    this._changeTurns();
    this._checkForWins();

    this.state = {
      ...this.state,
      moves: [...this.state.moves, move.move],
      xScore: this._xScore,
      oScore: this._oScore,
    };
    this._moveCount++;

    this._checkForGameEnding();
  }

  /**
   * Checks all three sub-games for any new three-in-a-row conditions.
   * Awards points and marks boards as "won" so they can't be played on.
   */
  private _checkForWins(): void {
    // TODO: implement me
    if (this._games.A.state.status === 'OVER' && !this._completedBoards.includes('A')) {
      if (this._games.A.state.winner === this.state.x) {
        this._xScore++;
      } else if (this._games.A.state.winner === this.state.o) {
        this._oScore++;
      }
      this._completedBoards.push('A');
    } else if (this._games.B.state.status === 'OVER' && !this._completedBoards.includes('B')) {
      if (this._games.B.state.winner === this.state.x) {
        this._xScore++;
      } else if (this._games.B.state.winner === this.state.o) {
        this._oScore++;
      }
      this._completedBoards.push('B');
    } else if (this._games.C.state.status === 'OVER' && !this._completedBoards.includes('C')) {
      if (this._games.C.state.winner === this.state.x) {
        this._xScore++;
      } else if (this._games.C.state.winner === this.state.o) {
        this._oScore++;
      }
      this._completedBoards.push('C');
    }
  }

  /**
   * A Quantum Tic-Tac-Toe game ends when no more moves are possible.
   * This happens when all squares on all boards are either occupied or part of a won board.
   */
  private _checkForGameEnding(): void {
    // TODO: implement me
    if (
      this._completedBoards.includes('A') &&
      this._completedBoards.includes('B') &&
      this._completedBoards.includes('C')
    ) {
      let quantumWinner: string | undefined;

      if (this._xScore > this._oScore) {
        quantumWinner = this.state.x;
      } else if (this._xScore < this._oScore) {
        quantumWinner = this.state.o;
      }

      this.state = {
        ...this.state,
        status: 'OVER',
        winner: quantumWinner
      };
    }
  }

  private _changeTurns(): void {
    if (this.turn === 'X') this.turn = 'O';
    else this.turn = 'X';
  }
}