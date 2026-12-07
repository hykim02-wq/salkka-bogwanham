/**
 * 소개 페이지 체험 칸: 입력한 물건으로 3일 뒤 받을 질문을 미리 보여 준다.
 * 체험 내용은 저장하지 않는다.
 */
(() => {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = (v) => Number(String(v || '').replace(/[^0-9]/g, '')) || 0;
  let mood = '스트레스';

  $('#dPrice').addEventListener('input', (e) => {
    const v = num(e.target.value);
    e.target.value = v ? v.toLocaleString('ko-KR') : '';
  });

  $('#dMood').addEventListener('click', (e) => {
    const b = e.target.closest('.chip');
    if (!b) return;
    mood = b.dataset.v;
    document.querySelectorAll('#dMood .chip').forEach((c) => c.classList.toggle('on', c === b));
  });

  $('#demo').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#dName').value.trim();
    const price = num($('#dPrice').value);
    if (!name || !price) return;
    const won = price.toLocaleString('ko-KR') + '원';
    $('#dResult').innerHTML = `<div class="rcard">
      <small>3일 뒤 보관함에서 받을 질문</small>
      <div class="memo">3일 전의 내가 남긴 메모<br><b>"${esc(mood)} 때문에 ${esc(name)}을(를) 담았어요"</b></div>
      <div class="q">지금도 ${esc(won)}을 쓰고 싶어요?</div>
      <small>안 사면 이만큼 아껴요</small>
      <div class="eq" style="margin-top:8px">
        <span>커피 ${Math.floor(price / 4500)}잔</span><span>치킨 ${Math.floor(price / 22000)}마리</span><span>영화 ${Math.floor(price / 15000)}편</span>
      </div>
      <a class="btn pri" href="app.html" style="margin-top:20px">진짜로 맡기러 가기</a>
    </div>`;
  });
})();
