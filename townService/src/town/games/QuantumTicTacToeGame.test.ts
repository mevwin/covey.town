import { createPlayerForTesting } from '../../TestUtils';
import Player from '../../lib/Player';
import { GameMove } from '../../types/CoveyTownSocket';
import QuantumTicTacToeGame from './QuantumTicTacToeGame';

describe('QuantumTicTacToeGame', () => {
  let game: QuantumTicTacToeGame;
  let player1: Player;
  let player2: Player;

  beforeEach(() => {
    game = new QuantumTicTacToeGame();
    player1 = createPlayerForTesting();
    player2 = createPlayerForTesting();
  });

  describe('_join', () => {
    it('should add the first player as X', () => {
      game.join(player1);
      expect(game.state.x).toBe(player1.id);
      expect(game.state.o).toBeUndefined();
      expect(game.state.status).toBe('WAITING_TO_START');
    });
  });

  describe('_leave', () => {
    describe('when two players are in the game', () => {
      beforeEach(() => {
        game.join(player1);
        game.join(player2);
      });

      it('should set the game to OVER and declare the other player the winner', () => {
        game.leave(player1);
        expect(game.state.status).toBe('OVER');
        expect(game.state.winner).toBe(player2.id);
      });
    });
  });

  describe('applyMove', () => {
    beforeEach(() => {
      game.join(player1);
      game.join(player2);
    });

    const makeMove = (player: Player, board: 'A' | 'B' | 'C', row: 0 | 1 | 2, col: 0 | 1 | 2) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const move: GameMove<any> = {
        playerID: player.id,
        gameID: game.id,
        move: { board, row, col },
      };
      game.applyMove(move);
    };

    it('should place a piece on an empty square', () => {
      makeMove(player1, 'A', 0, 0);
      // @ts-expect-error - private property
      expect(game._games.A.board[0][0]).toBe('X');
      expect(game.state.moves.length).toBe(1);
    });

    describe('scoring and game end', () => {
      it('should award a point when a player gets three-in-a-row', () => {
        // X gets a win on board A
        makeMove(player1, 'A', 0, 0); // X
        makeMove(player2, 'B', 0, 0); // O
        makeMove(player1, 'A', 0, 1); // X
        makeMove(player2, 'B', 0, 1); // O
        makeMove(player1, 'A', 0, 2); // X -> scores 1 point

        expect(game.state.xScore).toBe(1);
        expect(game.state.oScore).toBe(0);
      });
    });

    describe('game completion w/ winner', () => {
      it ('game should end after no more moves are made', () => {
        makeMove(player1, 'A', 0, 0); // X
        makeMove(player2, 'B', 0, 0); // O
        makeMove(player1, 'A', 0, 1); // X
        makeMove(player2, 'B', 0, 1); // O
        makeMove(player1, 'A', 0, 2); // X -> scores 1 point
        makeMove(player2, 'B', 0, 2); // O -> scores 1 point
        makeMove(player1, 'C', 0, 0); // X
        makeMove(player2, 'C', 1, 0); // O
        makeMove(player1, 'C', 0, 1); // X
        makeMove(player2, 'C', 1, 1); // O
        makeMove(player1, 'C', 0, 2); // X -> scores 1 point

        expect(game.state.status).toBe('OVER');
        expect(game.state.winner).toBe(player1.id);
      });
    });

    describe('game tie', () => {
      it ('should end game with no winner after no more moves are made', () => {
        makeMove(player1, 'A', 0, 0); // X
        makeMove(player2, 'B', 0, 0); // O
        makeMove(player1, 'A', 0, 1); // X
        makeMove(player2, 'B', 0, 1); // O
        makeMove(player1, 'A', 0, 2); // X -> scores 1 point
        makeMove(player2, 'B', 0, 2); // O -> scores 1 point

        makeMove(player1, 'C', 0, 0); // X
        makeMove(player2, 'C', 0, 1); // O
        makeMove(player1, 'C', 0, 2); // X

        makeMove(player2, 'C', 1, 0); // O
        makeMove(player1, 'C', 1, 2); // X
        makeMove(player2, 'C', 1, 1); // O

        makeMove(player1, 'C', 2, 1); // X
        makeMove(player2, 'C', 2, 2); // O
        makeMove(player1, 'C', 2, 0); // X
        

        expect(game.state.status).toBe('OVER');
        expect(game.state.winner).toBe(undefined);
        expect(game.state.xScore).toBe(game.state.oScore);
      });
    });

    describe('skipping turn', () => {
      it ('should skip other player\'s turn if placing on marked space', () => {
        makeMove(player1, 'A', 0, 0); // X
        makeMove(player2, 'A', 0, 0); // O

        expect(game.turn).toBe('X');
        expect(game.state.publiclyVisible.A[0][0]).toBe(true);
      });
    });
  });
});
