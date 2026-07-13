/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Option {
  text: string;
  type: "共感・優しさ" | "論理・冷静" | "行動・情熱" | "ユーモア・柔軟";
}

export interface Question {
  id: number;
  question: string;
  options: Option[];
}

export interface Result {
  type: "共感・優しさ" | "論理・冷静" | "行動・情熱" | "ユーモア・柔軟";
  title: string;
  catchphrase: string;
  praise: string;
}
