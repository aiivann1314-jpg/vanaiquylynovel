export type Story = {
  slug: string; title: string; coverTitle: string; author: string; genre: string;
  status: string; chapters: number; description: string; cover: string; chapterTitles: string[];
};
export const stories: Story[] = [
  {
    slug: "duoi-trang-dem", title: "Dưới Trăng Đêm", coverTitle: "DƯỚI\nTRĂNG ĐÊM",
    author: "Elysian", genre: "Hiện đại", status: "Đang ra", chapters: 2,
    description: "Một cuộc gặp gỡ tưởng chừng bình thường lại mở ra những bí mật được cất giấu phía sau ánh đèn thành phố.",
    cover: "cover-night", chapterTitles: ["Cuộc gặp lúc nửa đêm", "Lời hẹn chưa thành"]
  },
  {
    slug: "mua-hoa-roi", title: "Mùa Hoa Rơi", coverTitle: "MÙA\nHOA RƠI",
    author: "Elysian", genre: "Cổ trang", status: "Hoàn thành", chapters: 2,
    description: "Giữa kinh thành phồn hoa, một câu chuyện cũ lặng lẽ được viết tiếp qua những mùa hoa.",
    cover: "cover-blossom", chapterTitles: ["Cánh hoa đầu mùa", "Người trong cố sự"]
  },
  {
    slug: "tinh-ha", title: "Tinh Hà", coverTitle: "星河\nTINH HÀ",
    author: "Elysian", genre: "Huyền huyễn", status: "Đang ra", chapters: 2,
    description: "Một hành trình đi tìm câu trả lời giữa những vì sao xa và miền ký ức đã ngủ quên.",
    cover: "cover-stars", chapterTitles: ["Ánh sao lạc lối", "Cánh cửa ngân hà"]
  }
];
