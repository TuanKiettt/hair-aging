// Content and geometry metadata preserved from the user-provided reference.
const Z0 = 1.5;
export const PARTS = {
 shaft:{t:'Thân tóc',d:'Phần tóc nhìn thấy, cấu tạo chủ yếu từ protein keratin. Gồm lớp biểu bì tóc (cuticle) bên ngoài và lõi tóc (cortex) bên trong.'},
 epidermis:{t:'Biểu bì (thượng bì)',d:'Lớp ngoài cùng của da đầu, đóng vai trò hàng rào: giữ ẩm, ngăn vi khuẩn, nấm và tác nhân gây hại. Tế bào được thay mới liên tục, khoảng 4 tuần một lần.'},
 dermis:{t:'Trung bì',d:'Lớp dày nhất, giàu collagen và elastin, chứa nang tóc, tuyến bã, mạch máu và dây thần kinh.'},
 fat:{t:'Hạ bì (mô mỡ dưới da)',d:'Lớp đệm giữ nhiệt và dự trữ năng lượng, nơi các mạch máu lớn đi qua để nuôi da đầu.'},
 follicle:{t:'Nang tóc',d:'“Nhà máy” sản xuất sợi tóc. Mỗi nang tóc hoạt động theo chu kỳ: mọc – chuyển tiếp – nghỉ – rụng, rồi bắt đầu chu kỳ mới.'},
 bulb:{t:'Bầu tóc (hành tóc)',d:'Nơi tế bào phân chia nhanh để tạo ra sợi tóc. Tế bào sắc tố (melanocyte) tại đây quyết định màu tóc.'},
 papilla:{t:'Nhú bì',d:'Cụm tế bào nhận máu và dưỡng chất, phát tín hiệu điều khiển tốc độ mọc và độ dày của sợi tóc.'},
 sebaceous:{t:'Tuyến bã nhờn',d:'Tiết bã nhờn làm mềm tóc và bảo vệ da đầu. Tiết quá nhiều gây bết dính, bít tắc và tạo môi trường cho nấm.'},
 arrector:{t:'Cơ dựng lông',d:'Cơ nhỏ nối nang tóc với lớp biểu bì, co lại khi lạnh hoặc xúc động.'},
 artery:{t:'Động mạch',d:'Mang máu giàu oxy và dưỡng chất đến nuôi nang tóc.'},
 vein:{t:'Tĩnh mạch',d:'Đưa máu đã trao đổi chất cùng chất thải trở về.'},
 capillary:{t:'Vi mạch',d:'Mạng mao mạch li ti len lỏi trong trung bì, đưa dưỡng chất đến từng nang tóc.'},
 sweat:{t:'Tuyến mồ hôi',d:'Điều hòa nhiệt độ, góp phần tạo lớp màng ẩm bảo vệ trên bề mặt da đầu.'},
 nerve:{t:'Dây thần kinh',d:'Cảm nhận chạm, ngứa, đau. Da đầu trở nên nhạy cảm hơn khi hàng rào bảo vệ suy yếu.'},
 flake:{t:'Vảy gàu & tế bào chết',d:'Tế bào sừng bong ra không đều, kết hợp bã nhờn tạo thành vảy, bít lỗ chân lông và gây ngứa.'},
 oil:{t:'Dầu thừa',d:'Bã nhờn dư tích tụ trên bề mặt, bị oxy hóa gây kích ứng và nuôi nấm Malassezia – tác nhân chính gây gàu.'},
 barrier:{t:'Màng bảo vệ',d:'Lớp màng ẩm và chống oxy hóa được củng cố, giúp giữ nước và ngăn tác nhân gây hại xâm nhập.'},
 cuticleH:{t:'Lớp biểu bì tóc khỏe',d:'Các lớp vảy keratin xếp chồng khép kín như mái ngói, mịn màng, phản chiếu ánh sáng và bảo vệ lõi tóc.'},
 cortexH:{t:'Lõi tóc khỏe',d:'Các bó sợi keratin xoắn chặt, giàu protein, liên kết bền chặt giúp tóc chắc khỏe và đàn hồi.'},
 cuticleD:{t:'Lớp biểu bì tóc lão hóa',d:'Vảy biểu bì bong tróc, xơ rách, hở ra khiến tóc dễ mất nước, xỉn màu và dễ rối.'},
 cortexD:{t:'Lõi tóc lão hóa',d:'Liên kết keratin bị đứt gãy, các bó sợi tở ra và gãy ngắn, lõi tóc rỗng dần, tóc mất đàn hồi và dễ gãy rụng.'},
 medullaH:{t:'Tủy tóc (medulla)',d:'Phần lõi trung tâm xốp, nằm giữa các bó sợi keratin. Ở sợi tóc khỏe, tủy tóc được bao bọc chặt bởi vỏ tóc.'},
 hollowD:{t:'Lõi tóc rỗng',d:'Khi protein bị oxy hóa và rửa trôi, phần lõi trung tâm trống rỗng, sợi tóc nhẹ, xốp, dễ hút nước rồi mất nước và gãy.'}
};
export const FACTORS=[
 {k:'uv',n:'Tia UV',d:'Tạo gốc tự do (ROS), phá hủy collagen ở da đầu và keratin ở sợi tóc.',c:'#9b5cf0',g:0},
 {k:'pol',n:'Ô nhiễm & khói bụi',d:'Bụi mịn bám trên da đầu, gây viêm và tăng stress oxy hóa.',c:'#6b6b6b',g:0},
 {k:'stress',n:'Căng thẳng (stress)',d:'Rối loạn nội tiết, đẩy nhiều nang tóc chuyển sớm sang pha nghỉ.',c:'#8a63d2',g:0},
 {k:'chem',n:'Hóa chất',d:'Nhuộm, tẩy, uốn làm bong lớp biểu bì tóc và đứt liên kết keratin.',c:'#2f9e6a',g:0},
 {k:'oil',n:'Dầu thừa & tế bào chết',d:'Bít tắc lỗ chân lông, tạo môi trường cho nấm gây gàu phát triển.',c:'#d39b16',g:1},
 {k:'age',n:'Tuổi tác',d:'Tế bào tái tạo chậm, collagen và sắc tố melanin suy giảm theo thời gian.',c:'#b0613a',g:2}
];
export const MECH=[
 {k:'dna',n:'Tổn thương DNA & rối loạn chu kỳ tóc',d:'Gốc tự do tấn công DNA của tế bào gốc nang tóc và tế bào sắc tố. Pha mọc (anagen) ngắn lại, pha nghỉ (telogen) kéo dài – tóc rụng nhiều hơn, mọc lại chậm và bạc sớm.',out:'Rụng tóc',od:'Nang tóc nghỉ sớm, tóc rụng nhiều hơn bình thường và mọc lại chậm.'},
 {k:'blood',n:'Giảm lưu thông máu',d:'Vi mạch quanh nang tóc thưa và hẹp dần. Lượng oxy và dưỡng chất đến nhú bì giảm – nang tóc teo nhỏ, sợi tóc mọc ra mảnh và yếu hơn.',out:'Tóc thưa mỏng',od:'Nang tóc teo nhỏ, sợi tóc mảnh dần, mật độ giảm, lộ da đầu.'},
 {k:'protein',n:'Tổn thương cấu trúc protein tóc',d:'Keratin – protein chiếm phần lớn sợi tóc – bị oxy hóa, các liên kết bị đứt gãy. Lớp biểu bì tóc bong tróc, lõi tóc rỗng dần.',out:'Tóc xơ rối',od:'Tóc khô, mất độ bóng, dễ rối, chẻ ngọn và gãy.'},
 {k:'barrier',n:'Hàng rào bảo vệ da đầu suy yếu',d:'Lớp biểu bì mỏng đi, lipid giữ ẩm suy giảm – da đầu mất nước, dễ kích ứng. Bã nhờn và tế bào chết tích tụ tạo điều kiện cho nấm gây gàu.',out:'Gàu, ngứa & nhạy cảm',od:'Da đầu bong vảy, ngứa, dễ kích ứng với hóa chất và môi trường.'}
];
export const BENEFITS=[
 {f:'balance',n:'Cân bằng môi trường da đầu',d:'Giảm các tác nhân gây hại như nấm, dầu thừa và gốc tự do.'},
 {f:'barrier',n:'Củng cố hàng rào bảo vệ',d:'Thành phần chống oxy hóa giúp tăng độ ẩm, làm dịu và củng cố cấu trúc da đầu để chân tóc bám chắc hơn.'},
 {f:'dna',n:'Nuôi dưỡng chân tóc',d:'Đưa dưỡng chất đến nang tóc, giúp tóc mọc dày, chắc khỏe và suôn mượt hơn.'},
 {f:'protein',n:'Cải thiện cấu trúc tóc từ bên trong',d:'Giảm xơ rối, cho tóc suôn mượt – chứ không chỉ phủ một lớp bóng bên ngoài.'}
];
export const ICONS={
 'Rụng tóc':'<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#C2560E" stroke-width="2" stroke-linecap="round"><path d="M4 26h22"/><path d="M9 26c0-7 2-13 6-18"/><path d="M18 14c2 3 3 7 4 10" stroke-dasharray="2 3"/><circle cx="22" cy="25" r="1.2" fill="#C2560E"/></svg>',
 'Tóc thưa mỏng':'<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#C2560E" stroke-width="2" stroke-linecap="round"><path d="M4 26h22"/><path d="M8 26c0-8 1-14 3-18"/><path d="M15 26c0-6 .5-10 1.5-13" stroke-width="1.2"/><path d="M22 26c0-5 .5-8 1-10" stroke-width=".9"/></svg>',
 'Tóc xơ rối':'<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#C2560E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 25l4-6-3-4 5-3-2-5 5 2 3-4 2 5 5-1-2 5 4 3-5 2 1 6"/></svg>',
 'Gàu, ngứa & nhạy cảm':'<svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="#C2560E" stroke-width="2" stroke-linecap="round"><path d="M4 20c6-3 16-3 22 0"/><path d="M7 14l2-2 2 2-2 2z" fill="#F8DDBD"/><path d="M15 10l2-2 2 2-2 2z" fill="#F8DDBD"/><path d="M20 16l2-2 2 2-2 2z" fill="#F8DDBD"/><path d="M8 25h3M14 26h3M20 25h3"/></svg>'
};
export const STEPS=[{s:'Cấu trúc'},{s:'Tác nhân'},{s:'Cơ chế'},{s:'Hậu quả'},{s:'Sợi tóc'}];


export const PRODUCTS={
 shampoo:{lead:'Gội đầu là bước nền: làm sạch, cân bằng da đầu và bảo vệ sợi tóc.',stages:[
  {k:'clean',t:'Làm sạch dịu nhẹ',d:'Bọt mịn bao lấy dầu thừa, vảy gàu và bụi mịn rồi cuốn trôi khỏi da đầu, không làm mất lớp ẩm tự nhiên.',cam:[[3.2,3.6,6.4],[0,0.2,0.4]],lb:[{t:'Bọt mịn bao lấy bụi bẩn',p:[0.6,0.55,1.0]},{t:'Dầu thừa & vảy gàu bị cuốn trôi',p:[-1.3,0.35,0.5]}]},
  {k:'balance',t:'Cân bằng môi trường da đầu',d:'Giảm các tác nhân gây hại như nấm, dầu thừa và gốc tự do; làm dịu da đầu, giảm đỏ và ngứa.',cam:[[2.4,3.0,5.6],[0.3,0,0.5]],lb:[{t:'Nấm & gốc tự do giảm',p:[0.9,0.15,0.3]},{t:'Da đầu dịu, bớt đỏ',p:[-1.2,0.03,1.2]}]},
  {k:'hair',t:'Bảo vệ & phục hồi sợi tóc',d:'Dưỡng chất bám lên thân tóc giúp lớp biểu bì khép lại, tóc suôn mượt và bóng khỏe – cải thiện từ bên trong chứ không chỉ phủ bóng bên ngoài.',cam:[[3.8,2.4,7.2],[0,1.2,0.9]],lb:[{t:'Thân tóc bóng mượt hơn',p:[0.45,1.7,Z0]}]}
 ]},
 serum:{lead:'Sau khi gội sạch, tinh chất đưa hoạt chất xuống tận chân tóc để nuôi dưỡng từ gốc.',stages:[
  {k:'absorb',t:'Thẩm thấu sâu',d:'Kết cấu mỏng nhẹ, hoạt chất thẩm thấu qua bề mặt và đi theo nang tóc xuống tận chân tóc.',cam:[[2.6,0.6,6.6],[0,-1.2,1.3]],lb:[{t:'Hoạt chất theo nang tóc',p:[0.28,-1.3,Z0]},{t:'Thẩm thấu vào trung bì',p:[1.0,-0.8,Z0+0.05]}]},
  {k:'antiox',t:'Chống oxy hóa',d:'Hoạt chất chống oxy hóa trung hòa gốc tự do, bảo vệ tế bào nang tóc và collagen khỏi tổn thương.',cam:[[3.0,-0.8,6.8],[0.2,-1.6,1.4]],lb:[{t:'Gốc tự do bị trung hòa',p:[0.95,-1.7,Z0+0.05]}]},
  {k:'circ',t:'Hỗ trợ vi tuần hoàn',d:'Vi mạch quanh nang tóc được hỗ trợ lưu thông, đưa nhiều oxy và dưỡng chất hơn đến nhú bì.',cam:[[2.6,-2.2,6.6],[0,-2.6,1.4]],lb:[{t:'Vi mạch lưu thông tốt hơn',p:[0.78,-1.7,Z0+0.03]},{t:'Máu nuôi nhú bì',p:[0,-3.0,Z0]}]},
  {k:'barrier',t:'Củng cố hàng rào bảo vệ',d:'Tăng độ ẩm, làm dịu và củng cố cấu trúc da đầu để chân tóc bám chắc hơn.',cam:[[3.0,3.0,5.8],[0,0,0.8]],lb:[{t:'Màng ẩm bảo vệ',p:[-1.0,0.1,0.8]},{t:'Giữ nước trong biểu bì',p:[0.9,-0.2,Z0+0.03]}]},
  {k:'root',t:'Nuôi dưỡng chân tóc',d:'Nang tóc được nuôi dưỡng khỏe mạnh, sợi tóc mọc dày và chắc hơn, kéo dài pha phát triển.',cam:[[4.6,0.4,8.6],[0,-1.0,1.2]],lb:[{t:'Nang tóc to khỏe',p:[0.3,-2.5,Z0]},{t:'Tóc mới mọc',p:[-1.45,0.75,Z0]}]}
 ]}
};
