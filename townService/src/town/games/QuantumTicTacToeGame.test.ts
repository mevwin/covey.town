import { createPlayerForTesting } from '../../TestUtils';
import { GAME_OVER_MESSAGE, INVALID_MOVE_MESSAGE } from '../../lib/InvalidParametersError';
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

    const makeMove = (
      player: Player,
      board: 'A' | 'B' | 'C',
      row: 0 | 1 | 2,
      col: 0 | 1 | 2,
      gamePiece: 'X' | 'O',
    ) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const move: GameMove<any> = {
        playerID: player.id,
        gameID: game.id,
        move: { board, row, col, gamePiece },
      };
      game.applyMove(move);
    };

    it('should place a piece on an empty square', () => {
      makeMove(player1, 'A', 0, 0, 'X');
      // @ts-expect-error - private property
      expect(game._games.A._board[0][0]).toBe('X');
      expect(game.state.moves.length).toBe(1);
    });

    it('should throw an error if a player tries to play on their own piece', () => {
      makeMove(player1, 'A', 0, 0, 'X'); // X
      makeMove(player2, 'A', 0, 1, 'O'); // O

      expect(() => makeMove(player1, 'A', 0, 0, 'X')).toThrowError(INVALID_MOVE_MESSAGE);
    });

    it('should handle a collision by losing the second players turn', () => {
      makeMove(player1, 'A', 0, 0, 'X'); // X
      makeMove(player2, 'A', 0, 0, 'O'); // O

      // @ts-expect-error - private property
      expect(game._games.A.state.moves.length).toEqual(1);
      expect(game.state.publiclyVisible.A[0][0]).toBe(true);
    });

    describe('scoring and game end', () => {
      it('should not allow moves on a board that has been won', () => {
        makeMove(player1, 'A', 0, 0, 'X'); // X
        makeMove(player2, 'B', 0, 0, 'O'); // O
        makeMove(player1, 'A', 0, 1, 'X'); // X
        makeMove(player2, 'B', 0, 1, 'O'); // O
        makeMove(player1, 'A', 0, 2, 'X'); // X -> scores 1 point

        // @ts-expect-error - private property
        expect(game._games.A.state.winner).toBe(game.state.x);
        // @ts-expect-error - private property
        expect(game._games.A.state.status).toBe('OVER');

        expect(() => makeMove(player2, 'A', 1, 1, 'O')).toThrowError(GAME_OVER_MESSAGE);
      });

      it('should end the game when all boards are full or won (X wins)', () => {
        makeMove(player1, 'A', 0, 0, 'X'); // X
        makeMove(player2, 'B', 0, 0, 'O'); // O
        makeMove(player1, 'A', 0, 1, 'X'); // X
        makeMove(player2, 'B', 0, 1, 'O'); // O
        makeMove(player1, 'A', 0, 2, 'X'); // X -> scores 1 point

        // @ts-expect-error - private property
        expect(game._games.A.state.winner).toBe(game.state.x);
        // @ts-expect-error - private property
        expect(game._games.A.state.status).toBe('OVER');

        makeMove(player2, 'B', 0, 2, 'O'); // O -> scores 1 point

        // @ts-expect-error - private property
        expect(game._games.B.state.winner).toBe(game.state.o);
        // @ts-expect-error - private property
        expect(game._games.B.state.status).toBe('OVER');

        makeMove(player1, 'C', 0, 0, 'X'); // X
        makeMove(player2, 'C', 1, 0, 'O'); // O
        makeMove(player1, 'C', 0, 1, 'X'); // X
        makeMove(player2, 'C', 1, 1, 'O'); // O
        makeMove(player1, 'C', 0, 2, 'X'); // X -> scores 1 point

        // @ts-expect-error - private property
        expect(game._games.C.state.winner).toBe(game.state.x);
        // @ts-expect-error - private property
        expect(game._games.C.state.status).toBe('OVER');

        expect(game.state.status).toBe('OVER');
        expect(game.state.winner).toBe(game.state.x);
      });

      it('should end the game when all boards are full or won (O wins)', () => {
        makeMove(player1, 'A', 0, 0, 'X'); // X
        makeMove(player2, 'B', 0, 0, 'O'); // O
        makeMove(player1, 'A', 0, 1, 'X'); // X
        makeMove(player2, 'B', 0, 1, 'O'); // O
        makeMove(player1, 'A', 0, 2, 'X'); // X -> scores 1 point

        // @ts-expect-error - private property
        expect(game._games.A.state.winner).toBe(game.state.x);
        // @ts-expect-error - private property
        expect(game._games.A.state.status).toBe('OVER');

        makeMove(player2, 'B', 0, 2, 'O'); // O -> scores 1 point

        // @ts-expect-error - private property
        expect(game._games.B.state.winner).toBe(game.state.o);
        // @ts-expect-error - private property
        expect(game._games.B.state.status).toBe('OVER');

        makeMove(player1, 'C', 0, 0, 'X'); // X
        makeMove(player2, 'C', 1, 0, 'O'); // O
        makeMove(player1, 'C', 0, 1, 'X'); // X
        makeMove(player2, 'C', 1, 1, 'O'); // O
        makeMove(player1, 'C', 2, 2, 'X'); // X
        makeMove(player2, 'C', 1, 2, 'O'); // O -> scores 1 point

        // @ts-expect-error - private property
        expect(game._games.C.state.winner).toBe(game.state.o);
        // @ts-expect-error - private property
        expect(game._games.C.state.status).toBe('OVER');

        expect(game.state.status).toBe('OVER');
        expect(game.state.winner).toBe(game.state.o);
      });

      it('should declare a tie if scores are equal at the end', () => {
        makeMove(player1, 'A', 0, 0, 'X'); // X
        makeMove(player2, 'B', 0, 0, 'O'); // O
        makeMove(player1, 'A', 0, 1, 'X'); // X
        makeMove(player2, 'B', 0, 1, 'O'); // O
        makeMove(player1, 'A', 0, 2, 'X'); // X -> scores 1 point

        // @ts-expect-error - private property
        expect(game._games.A.state.winner).toBe(game.state.x);
        // @ts-expect-error - private property
        expect(game._games.A.state.status).toBe('OVER');

        makeMove(player2, 'B', 0, 2, 'O'); // O -> scores 1 point

        // @ts-expect-error - private property
        expect(game._games.B.state.winner).toBe(game.state.o);
        // @ts-expect-error - private property
        expect(game._games.B.state.status).toBe('OVER');

        makeMove(player1, 'C', 0, 0, 'X'); // X
        makeMove(player2, 'C', 0, 1, 'O'); // O
        makeMove(player1, 'C', 0, 2, 'X'); // X

        makeMove(player2, 'C', 1, 0, 'O'); // O
        makeMove(player1, 'C', 1, 2, 'X'); // X
        makeMove(player2, 'C', 1, 1, 'O'); // O

        makeMove(player1, 'C', 2, 1, 'X'); // X
        makeMove(player2, 'C', 2, 2, 'O'); // O
        makeMove(player1, 'C', 2, 0, 'X'); // X

        // @ts-expect-error - private property
        expect(game._games.C.state.winner).toBeUndefined();
        // @ts-expect-error - private property
        expect(game._games.C.state.status).toBe('OVER');

        expect(game.state.status).toBe('OVER');
        expect(game.state.winner).toBeUndefined();
        expect(game.state.xScore).toEqual(game.state.oScore);
      });

      it('should award a point when a player gets three-in-a-row', () => {
        // X gets a win on board A
        makeMove(player1, 'A', 0, 0, 'X'); // X
        makeMove(player2, 'B', 0, 0, 'O'); // O
        makeMove(player1, 'A', 0, 1, 'X'); // X
        makeMove(player2, 'B', 0, 1, 'O'); // O
        makeMove(player1, 'A', 0, 2, 'X'); // X -> scores 1 point

        expect(game.state.xScore).toBe(1);
        expect(game.state.oScore).toBe(0);
      });

      it('should allow player to play on board with no winner', () => {
        makeMove(player1, 'C', 0, 0, 'X'); // X
        makeMove(player2, 'C', 0, 1, 'O'); // O
        makeMove(player1, 'C', 0, 2, 'X'); // X

        makeMove(player2, 'C', 1, 0, 'O'); // O
        makeMove(player1, 'C', 1, 2, 'X'); // X
        makeMove(player2, 'C', 1, 1, 'O'); // O

        makeMove(player1, 'C', 2, 1, 'X'); // X
        makeMove(player2, 'C', 2, 2, 'O'); // O
        makeMove(player1, 'C', 2, 0, 'X'); // X

        // @ts-expect-error - private property
        expect(game._games.C.state.winner).toBeUndefined();
        // @ts-expect-error - private property
        expect(game._games.C.state.status).toBe('OVER');

        makeMove(player2, 'C', 2, 0, 'O'); // O -> X
        // @ts-expect-error - private property
        expect(game._games.C._board[2][0]).toEqual('X');
        // @ts-expect-error - private property
        expect(game._games.C.state.moves.length).toEqual(9);
        expect(game.state.publiclyVisible.C[2][0]).toBe(true);
      });
    });
  });

  describe('a full game from start to finish', () => {
    const makeMove = (
      player: Player,
      board: 'A' | 'B' | 'C',
      row: 0 | 1 | 2,
      col: 0 | 1 | 2,
      gamePiece: 'X' | 'O',
    ) => {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const move: GameMove<any> = {
        playerID: player.id,
        gameID: game.id,
        move: { board, row, col, gamePiece },
      };
      game.applyMove(move);
    };

    it('should correctly handle a full game, including collisions, scoring, and a final winner', () => {
      // todo, simulate full game
      game.join(player1);
      game.join(player2);

      makeMove(player1, 'A', 0, 0, 'X'); // X
      makeMove(player2, 'A', 0, 0, 'O'); // O -> X

      // @ts-expect-error - private property
      expect(game._games.A._board[0][0]).toBe('X');
      expect(game.state.publiclyVisible.A[0][0]).toBe(true);

      makeMove(player1, 'A', 0, 1, 'X'); // X
      makeMove(player2, 'B', 0, 0, 'O'); // O
      makeMove(player1, 'A', 0, 2, 'X'); // X -> scores 1 point

      expect(game.state.xScore).toBe(1);
      expect(game.state.oScore).toBe(0);
      expect(game.state.status).toBe('IN_PROGRESS');
      // @ts-expect-error - private property
      expect(game._games.A.state.winner).toBe(game.state.x);
      // @ts-expect-error - private property
      expect(game._games.A.state.status).toBe('OVER');

      makeMove(player2, 'B', 0, 1, 'O'); // O
      makeMove(player1, 'B', 0, 0, 'X'); // X -> O

      // @ts-expect-error - private property
      expect(game._games.B._board[0][0]).toBe('O');
      expect(game.state.publiclyVisible.B[0][0]).toBe(true);

      makeMove(player2, 'B', 0, 2, 'O'); // O -> scores 1 point
      expect(game.state.xScore).toBe(1);
      expect(game.state.oScore).toBe(1);
      expect(game.state.status).toBe('IN_PROGRESS');
      // @ts-expect-error - private property
      expect(game._games.B.state.winner).toBe(game.state.o);
      // @ts-expect-error - private property
      expect(game._games.B.state.status).toBe('OVER');

      makeMove(player1, 'C', 1, 1, 'X'); // O
      makeMove(player2, 'C', 1, 1, 'O'); // X -> O
      // @ts-expect-error - private property
      expect(game._games.C._board[1][1]).toBe('X');
      expect(game.state.publiclyVisible.C[1][1]).toBe(true);

      makeMove(player1, 'C', 1, 2, 'X'); // X
      makeMove(player2, 'C', 2, 0, 'O'); // O
      makeMove(player1, 'C', 1, 0, 'X'); // X

      expect(game.state.xScore).toBe(2);
      expect(game.state.oScore).toBe(1);
      expect(game.state.status).toBe('OVER');
      // @ts-expect-error - private property
      expect(game._games.C.state.winner).toBe(game.state.x);
      // @ts-expect-error - private property
      expect(game._games.C.state.status).toBe('OVER');
      expect(game.state.winner).toBe(game.state.x);
      expect(game.state.status).toBe('OVER');

      game.leave(player1);
      game.leave(player2);
    });
  });
});
