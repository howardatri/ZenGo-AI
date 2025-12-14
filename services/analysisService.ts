
import { BoardState, Player, AICommentary } from "../types";
import { GomokuAI } from "./gomokuAI";

/**
 * 本地局势分析服务
 * 基于 AI 评估分值给出实时反馈
 */
export function getLocalAnalysis(board: BoardState, ai: GomokuAI): AICommentary {
  // 借用 AI 类内部的评估逻辑（假设我们将 evaluateBoard 设为 public）
  // 或者在这里重新计算简单的局势
  const score = (ai as any).evaluateBoard(board);
  
  let analysis = "";
  let sentiment: AICommentary['sentiment'] = 'neutral';

  if (score > 50000) {
    analysis = "白棋局势大优，胜券在握。";
    sentiment = "positive";
  } else if (score > 5000) {
    analysis = "白棋目前占据主动，正在构建攻势。";
    sentiment = "positive";
  } else if (score < -50000) {
    analysis = "黑棋威胁巨大！必须立刻进行防御。";
    sentiment = "danger";
  } else if (score < -5000) {
    analysis = "黑棋目前略占优势，需要谨慎应对。";
    sentiment = "negative";
  } else {
    analysis = "棋局处于均势，双方都在寻找破绽。";
    sentiment = "neutral";
  }

  return {
    analysis: `${analysis} (当前盘面估值: ${score})`,
    sentiment
  };
}
