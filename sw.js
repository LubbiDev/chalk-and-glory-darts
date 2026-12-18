// Install complete game versions. An interrupted release must never replace
// a working copy. Isolate caches by path for shared static-hosting origins.
const CACHE_VERSION = 'v183';
const CACHE_TAG = 'v=183';
const scope = new URL(self.registration.scope);
const prefix = 'chalk-glory:'+scope.pathname+':';
const CACHE_NAME = prefix+CACHE_VERSION;

// Publishing adds hashes of the final files. A raw checkout also runs
// directly and checks versioned imports without requiring a build.
const coreHashes={"assets/analysis.css":"3ae61ba66ee8914217b5924339d8acad1cdf5459d42a25b53a5adfe64533fe8e","assets/apple-touch-icon.png":"11cb023d7e3989ad3aa86b3322047af12fed2cbabc1ab687942dc96362c695c6","assets/broadcast.css":"60ba5af7bb31fee965454e5fbad06cdabb420c3633237deee88dad2ee149b3f6","assets/cabinet.css":"bb871f3c385a17a942902a58e0c81466ccb32170511e31b957ec2730f10353c3","assets/calendar.css":"105396443cd221340f0df2d4bdf8a2d0b52cd4284479cf3c6da95a4c65148644","assets/case.css":"3617a92c8716eeb7b70f2f13ea4ee5e12bc05972db954c6436c42414b3c155c7","assets/cast/bev_hype.webp":"d068afc2ec6009257ad196dac24efe01503c76cf1c8258d4055d59f9c9445289","assets/cast/bev_neutral.webp":"fb6cbc3eb7306f7f82e69a7cc9d13ef072e25db6dbfcfacd14db8e6550616d9f","assets/cast/bev_proud.webp":"91ce1ec12dff7b7280d76a1617d41630cf9f526e99280bc1dd6ec0cd2a1d27e3","assets/cast/bev_tease.webp":"b6f7956297a4724b9bdfae5de827cb72857e19cc0f74c16d96fbf1e9672596ae","assets/cast/kev_hype.webp":"088771932b9dd2622702839f71d35e63d9292b3bcc17e4c741c044ea885c8c21","assets/cast/kev_neutral.webp":"576e8f7879f6ab7ade48ab583382c1e0697575dfe664218d13c6d4fc754671ba","assets/cast/kev_proud.webp":"ed80e03dbb78b1ecc8c666a86d93175df86cc076558ef927450df22b3611326d","assets/cast/kev_tease.webp":"f3b96c95fa4c03debefc85bfbd78c2ae5174265b4dc067b35f082e3014323507","assets/cast/trev_hype.webp":"f605f9075637e92bb3823f27e2b2d9d19083030af9ac99e6347185e379184900","assets/cast/trev_neutral.webp":"41342e331f8482b9a0f27154c19339ec729e78304ddffe4dc80109693935942b","assets/cast/trev_proud.webp":"4f4c280523b6953f92bf8635798cbd25823bd881eab92279f2fbef91701b3919","assets/cast/trev_tease.webp":"415ff9db7a2322cd7b9ed0561b436666f46ace35bb35f4e0ecfcfcb909ba5195","assets/chalk-duel.css":"0b6a8b51c4eae2ce570b7f834432e28c41822bc0be434b5b1001f3efd968ab3b","assets/checks.css":"a38c20d98c0f49d9587ebf5bebb4b3b1fc55713b5c02e725b23ebded42fea27d","assets/club.css":"67ddd042c32e5a784b5b2137af1c265359e6def3bef47b2e37d6d10750a82255","assets/coach.css":"3b14abfbd7f3a202dce72cebdbe87d4bc1290ef0759a4ca6b3415e0445423d4c","assets/coaching/three-throws.mp4":"797026167b73be7213078afe6d45c24be74d8f6d5b39f5d4b45e78868e4d3e1e","assets/commentary.css":"e54bfd8962d42e695066b6f13417d8592250cff5536303d7b2eee19ac246bf12","assets/drill-phone.css":"e60c55a30f71ef5be5c678cea5dc0f4986b8de3f2bc68b092a5cca952f74011f","assets/exhibition/ada.webp":"f83730271d0f26ef2a292df3762c713c85b3eb8d8b29e8c744142994c91f99b1","assets/exhibition/alf.webp":"501456a9c41ea4a96eb643335ad664e5a5f1e1433b0d576fa64585b1a3e18153","assets/exhibition/basil.webp":"6fe67276f9bc28bbdb1aba12d7125e5abe6a62c9dd3c7bb0345884e19c8cd722","assets/exhibition/brock.webp":"c1a85343f83fa7b4dd1c73a5fda076010f802bc2977c24f8d843c5785390c81b","assets/exhibition/chip.webp":"8b1c5be14de33c2553f7491b0204d95f0d4fa0c49fe5faae109272a07477605d","assets/exhibition/dino.webp":"0306ea004fcd2ce2c81fd4d12a30e8f7ca2c21b1040d580704098081391e43c2","assets/exhibition/dot.webp":"6e6d5465d126cd81f2e6813a507188de8ad13e9f90a0b4b662ecba6d4305c96b","assets/exhibition/eli.webp":"bd61dd59e43f5675b7da1331c4857a32ebcb488bf3dc2534408461897d43d194","assets/exhibition/ezra.webp":"299db7f783e6b81a32c05f41cca142d65dc6057ba81d78e5cc58c7402822c831","assets/exhibition/flash.webp":"720d8c6367ef3c5de657a1e5882dca98dc42645ce073c9f09f3db9661402bffc","assets/exhibition/flo.webp":"d7c347387c260ebc25107a574061cc805712b815836be4ac9283896a721b2ae0","assets/exhibition/frank.webp":"a48091bc67694e93a03e22f27c277ae037fc942d76e9396a7413de4bbae0ccc1","assets/exhibition/gauge.webp":"729bca17f78feb7a0122284b42ed5917cdfb8638a8c7774243e3e51a861210bd","assets/exhibition/gus.webp":"359a1efb4478afcdc119d5b2523757b5be3ffe8cdc1e986445f7df06d4426ccb","assets/exhibition/ice.webp":"d56be82461c65f601d74cba7c62d57171e666b3e3be4654244fa7310e6887bd6","assets/exhibition/ida.webp":"6dabfa58f328ceea06f3f8bfec1ab39e9bdd203ede252b6c94d62e780bb65877","assets/exhibition/ivy.webp":"66d1e82377e2f177ddb88f6580e1d039425ae663eb46c87d3c0d6b366401816e","assets/exhibition/joy.webp":"08e2c08123bfaa0a7b5320c616df12d0f68794a0bd10b13bc844a162d13d6d59","assets/exhibition/kit.webp":"2230240bc69dc4a01d211dd692f272ccd5b0e12e8a1372845f899e8892f9b023","assets/exhibition/len.webp":"05a2c3314de4998ddb4080fe7b61b668e3f0704e49379120cb8090f7191990cc","assets/exhibition/lex.webp":"ae607175f174ee06aeb26a289e536fcbf0ebb920029e8f3debf96c4b195ef850","assets/exhibition/marge.webp":"f915c67f1fb0a87b3defa9fc80989b2e7197a408fc475983ea60246ccf7be9b6","assets/exhibition/mo.webp":"2236c6f17feb0ca1803570466894726564d4c741ff0a6f027b776e3cf38c21c5","assets/exhibition/nell.webp":"982fc4dbe161fed229e4fd2200db8a958e014eb126ace62920d5b5228e278205","assets/exhibition/nora.webp":"5d19a870a48eec0aab7023e1f5c19af8c1d5bf849632240ec8e8210d7d170a12","assets/exhibition/pat.webp":"f1c9650cc65e0f577443f0caf1f46e8d13affeb9762ce55f1aae9d83dd677f44","assets/exhibition/pearl.webp":"9c3777af8f98a115cc0b5996107256a00ed173a2b7ca7f113319cb5596a92c3f","assets/exhibition/pip.webp":"682cc0c3fd83aaca32a3947a74a78addf0354205dbeb776d4382425f1ccfdbd0","assets/exhibition/raf.webp":"d7e1ab59428dd00341c22054baf72103a37b5c5a5ecce535b807b0e511609607","assets/exhibition/reg.webp":"f55299f6d49f0215f51fc987c80fcc084cad818489c0831ba3cf846bb757648b","assets/exhibition/remy.webp":"7b59fc6db68f88eb86abdd6a42c53a9be5a5cd54f6a2a4ce6d1873712c2c3808","assets/exhibition/rhea.webp":"109632f4d68f8c9d519b909033abf94574701ad060a4ea705bf762b91963e443","assets/exhibition/riff.webp":"39ef4ab0f36901f9eaeabbdbffdee54000a42f4667dbc53a8ae7c2a158c122c2","assets/exhibition/rory.webp":"af49561e89230d6291b0afba05220d70f3eb1add4e4a56fb79920dd61b5ab947","assets/exhibition/sal.webp":"57e7f2d4f1114019675c05dad5dca41916f54683326aaa9d3fbcf94f34f6a6a9","assets/exhibition/sid.webp":"368ab6806e5dc9ded7e0e89550edb113bba013de8cd2c1ca68a9778a9fc801d9","assets/exhibition/silk.webp":"eab647766d327abf2f4f474b155589304905d90bb30313981bfdf8383be08d7c","assets/exhibition/stan.webp":"d2a00ae0ec951a68a0d1b14fdef5bc87b80edc79b4fa71e59d2472dcf7af6eb5","assets/exhibition/tess.webp":"2ec6d14ecce0067e7c761ab1df2529f8d28bc431067b7ad5441baf8ac460096f","assets/exhibition/vera.webp":"ad5e0486ef6377ff0690a35b4e15a30d60712dd9b08a1b52732544eb6bb262aa","assets/exhibition/vito.webp":"a48a89c6cbf901304ba3a6e216b43c35bdc8bf58df2811de6649283f958544ea","assets/exhibition/zap.webp":"1836b077c2574868116d295353d5f86ad8017f94898873b4ad23ec81eba22d1a","assets/favicon.svg":"e26715a989a50206b8c28c0581577c686ebc8355cf0f09d86701a124dcba4798","assets/film-room.css":"0c6ca384f2184ae12ebc841a1a1734fa35e8c93780f1b5d9de3840f185a2a7f1","assets/finish-class.css":"b84d57d4f14590b0519d543298b359feca655077c0715a92ad335744f2d97e9f","assets/finish.css":"b2b852d629790921c0a8c705091c505d1fa80d65d919efe0b16ef2d02d91f293","assets/first-visit.css":"eb05c76b77f671085dfa4de4723faccd812c48c30d9f36aea4f1435aa866fb96","assets/foyer.css":"78eaec30151896ee068dcbf393909d26739d16ad74088980b6ab43ef49a9ea59","assets/gear.css":"054f645d31111bb2477da1379793073b06cfa286443117fe61fbc1c08b443ec6","assets/hold.css":"3d7fc05f93e3db74b9b9b9683306591f4fecda59edc4fe1e31cceb09dc3a5ca8","assets/home-board.css":"a426ba447024ac10e0863e9b4f5403f2a816efc498994b4c824524b0eccaffdb","assets/home-spot.css":"d9029babe581e7356654306fae042d85325cb49c6617037799b6556f905a2c61","assets/icon-192.png":"96a6f19c7c75d4eff08854aa49740e251ad110b52111ee9d1b3631eda122d043","assets/icon-512.png":"0a1f555788278afee5da29964116f9c3b8b749d11ddf1c7bdc3dfe4d7203f68c","assets/lie.css":"a300d8b57f0a07e7793ff81347b569dd3fea35ada5fa6acc782e7c65374549a1","assets/locker.css":"46f07ebbf7d821e0278e49d43cf16dc3af55dd0088ccf0d49c2cb1931b8bf749","assets/match.css":"8409cede402cd719ae22f41df643184709b2e19935ae64f9c925ce6b078a5524","assets/matchroom.css":"efe0da751e67293179884cc8f2a0682c7b28046bac2174f65048ae4dd81a168e","assets/matchroom/anton.woff2":"d0fa07ff63dd60cbc0e2f58e29c802dca2a5ae0276c999f59c6111ab7bbaec3b","assets/matchroom/arena.webp":"45ab1d864d1e5fde2bd5305b345297022986b5bd160d10034c9f7dc66530037b","assets/matchroom/ballroom.webp":"64088942b784e5b7c4b23e38750d480f2abd8b307d4fc39ea10af3cfe7a66d75","assets/matchroom/barlow-condensed.woff2":"3787a5a419171630e6890cfa47c4da067474d005cd0ff8dc11ec090fdc3ee2b8","assets/matchroom/blackpool.webp":"f5ce47fe14b554c22099afcee5d2ecc33ef62c86e963ac3580a9fc3db7ea8bd0","assets/matchroom/boards.webp":"b8265c2e5388ea5014eab086a49e621dbf8abebf37305ae3532d79525c5d2852","assets/matchroom/booth/gallery.webp":"358ce84c73eda9726e531adc0697a63e8a2617605749ae4493f8879c83f0d215","assets/matchroom/booth/pair.webp":"ca6bbb9049188c2ad53193e5bdf2ca7e7a11b69bac607ed4bffaba122ca527bd","assets/matchroom/case.webp":"42cded46b4772c623130321386cb60faa0695c62b1bb3b6e64ca0139c61acb2a","assets/matchroom/caveat.woff2":"891951df5e8b5b0f0bc760d31375405e795c666b5add70437de12d4a6482b33f","assets/matchroom/club.webp":"a77ad27539b57542e7941703a8d6fc98c18ecc1c0261b839ab5fb15c0269d734","assets/matchroom/coast.webp":"69917fd510a4fa1b1c0c98a361705d9624267f03bf809b02e2ea204e88bab9aa","assets/matchroom/copper.webp":"804cfa7bd00580958f4792f366bbe6dbdbae85a2aa46e9b5f9a75abb8790a0ad","assets/matchroom/entrance.webp":"b21c88271dff77161f92ffd105cee1329ca17f78a9dbc141d59cc9e931a70139","assets/matchroom/europe.webp":"a821110403d96275bca4285c9f6d4a792a8822f8089132fbb343c87867ebb498","assets/matchroom/film-comeback.webp":"9beb5f63ac6834af86c728f10a72a55494b8a3d743c9f6b05faf96f31b443c9b","assets/matchroom/film-nine.webp":"b498c12a1465762c5f5819fc8565fec677d8ec5be9fbf69802abe44d7b03b355","assets/matchroom/film-wire.webp":"74e9de25f9c576fdfaf7504f4c194c21144962b48b376005fdac0f72b2efa6ae","assets/matchroom/flight.webp":"49b13d29dd1a9afe21f219f11a9e45207669c7e8bc8bc364b1d489ca56535c8b","assets/matchroom/fraunces.woff2":"0c1f61f79bbc1ee1676e9e84cc062066b4ec64ed48d29b9a18526da5aeab245b","assets/matchroom/gallery.webp":"71a97bf3f34f7e8352219e656c01fae16bfac2c8910ad9ae98c50f4cab437c54","assets/matchroom/grandstand.webp":"c3f71ff826d37419e2db9e6226d1a2244c4e3ed54751c4d1aea7938158ee8403","assets/matchroom/home.webp":"af3232b0b96920df43c63df22931165a92355f639f959f41963f668f69e9cb25","assets/matchroom/honours.webp":"7a5d040ade73a16196148cba2292ccfdfe53a326eaaf85550eeec3702a4a8890","assets/matchroom/jetbrains-mono.woff2":"18be452724bfdc236c074ca94a249a7f41a86752c7d04ab258ce9ed5651f6a7e","assets/matchroom/league.webp":"294f3f14666f9caaf47a325c6244a233d085ad12226be0222afbd21fb1560e35","assets/matchroom/manrope.woff2":"8c2def024c1bf31aacf3624ae3c4d701269b4ec3dc765c04830839f0d36b2d9e","assets/matchroom/marquee.webp":"9c59f241a2a65049d4faad37f348a952af305dab7312279d124cdd0de36aa4ab","assets/matchroom/masters.webp":"31151940e0b3de8e0463e65330c1725b86c6d33fa156f20926dbd9f215044855","assets/matchroom/medals.webp":"79eaf95d3d23521e6fb51791393b78b474583895b472a8ae49b6c9cb2e5e1731","assets/matchroom/palace.webp":"f6c1a4a5dc66cb9b3beedc59297dba40f693a547bdd19aff6cf3109d5a1995fc","assets/matchroom/pavilion.webp":"d1aaf86b47af1480ae881f49b3b6349e31694f583cea5799922a5ecf7a4805ac","assets/matchroom/podium.webp":"31ec83d6d7c06d429b8afbc66f49104a053547a1354b4c464905f0c6f4c836af","assets/matchroom/showtime.webp":"12b35fcacd114b7d35cfeba8784b33e762f0528a9f302c7cec63d709c7073878","assets/matchroom/skytower.webp":"20e6c1f62fa134772da96e6ed4811d20bb7bbb871bfd1f1aaf0d20f73e4d6dd5","assets/matchroom/snug.webp":"0cbd7b3e0150a4f503a31c2c72f3e1cf6b38974c610ff8f1c84bd22e59c51aa0","assets/matchroom/social.webp":"48d913a93e49b600be900942781db40626be8b185d45fabb16d2ff8aacc9e2e8","assets/matchroom/spares.webp":"7b8bba4def9029bae9a3b83cec1e74fc3bd75e7d81fe0eacc8bcbd4d9064043e","assets/matchroom/sunday.webp":"cf84bdc1687d3930e2f05e29637fec28bf2ddce35aa4902309ea9aa3dc7cfb1a","assets/matchroom/terrace.mp3":"e50ca0ae765715dee84100b55895ceddcd77741c32c10610f20b162973c5caf2","assets/matchroom/tokyo.webp":"d2537c74b4660ef8a964fb74d899ad231f63d0fa8f1b3b59b2d505dbbaa7a36a","assets/matchroom/tour.webp":"72ebd2ebab0f5f8c3df1fe632779fe319fa4c66df3dcc58ba50ac00292365be1","assets/matchroom/trophy.webp":"56226ce4c60e86c19db65c62e3cd5553fb6f9296b106c1e679b6c255bf255d4e","assets/matchroom/vegas.webp":"6de02144579811b612cfb068fd56efbbef2f5049c0a91314177149b8a4646b0e","assets/matchroom/walnut.webp":"133237ecea40688500d6b1382f93bd7d236a9a5ed0261d422769215d5256b8ec","assets/music/a1_east_end_rhodes.mp3":"2912fa9f7f01dc644b1b45e42b5ceadef72a69fcd8813eb68a61f1229f219fc8","assets/music/a2_velvet_b3_soul.mp3":"4e90ff6f7d3f2086bda92dfa616ca38792387c8752f8c406e7ea0a5928d2b8cc","assets/music/ambience/crowd.mp3":"f84daa9f8b206b66032ff58776f04cc16e6e8d0a8ce0b5d15d94a9a6af8533ed","assets/music/ambience/pub_ally_pally.mp3":"637f6099e59b4a641dd425fca1232a9d0e1621fb6bd7efa9e636596225c26f46","assets/music/ambience/pub_boozer.mp3":"e9c2d11ea452a4e9652eaa402d817e8d540217fad7f51da9e7dc886fbfc71d7e","assets/music/ambience/pub_league.mp3":"c9cdd95de0fcc8b3ac133bf0dc3eb16b8039e2637c736ccff75ce6d4a16ba859","assets/music/ambience/pub_sunday.mp3":"fe4394c58237ff8f68e60943003638f609739816825b49dddc5834dd97ff1d21","assets/music/b1_sunday_acoustic.mp3":"49742feabd4507a03af8d17d5367850821380fce2f05080f6fced80c02b9414b","assets/music/b2_mile_end_twotone.mp3":"499ddf222c8ec4a66c8b412745cd7b52e24eb65ce5dde4c37e1ed0c66e8152a4","assets/music/c1_velvet_80s_juke.mp3":"6cf0dfc33dbca0ef8c8fcc20a1606b45c206ef0177461dd401c78de6edc0a614","assets/music/c2_ally_pally_walkon.mp3":"b03dba7100ac07583c363bd02fc026c313031e8b5a591d035e47726bbe4f7653","assets/navigation.css":"7daf603b1295f82cd840923b7dcfd624c0ff4762314f20c795f05cd0955df43f","assets/nights.css":"382a008b003857391ea7e05b550e243f59b29bcd6d3379f2a0655de2f67093df","assets/oche-view.css":"83f923f2e66347ee780087815f787fc0da92befe9379ef0785e5c1a1b75cb8b3","assets/oche.css":"87cccb45c0e36e8496cd4e828f0f9dea42f9f58ac2fe90ce2c1db7a0d7597aac","assets/pad.css":"fcf7a7a000500d1cfb16f2c3282068294d63067ed6b77e783549f5026dd5c865","assets/play-miss.css":"06c4f376cebf5f4bda6e265ff1f58a5ac2202dade3e597b7af2df18632ce25a1","assets/players.css":"505549f40de9dc94df67c528cccea60fb490387fe61ae4dade2420c362aad77a","assets/players/dot.webp":"9f40902b35cd3b47b31ef70fec7141324dcb648cba99a4cb2f1eb6c2f9216c14","assets/players/lineup-01.webp":"423017db692acf1f3701ff4fd174d22c417d8a20979007b9e6816880023ab19b","assets/players/lineup-02.webp":"2b20920d0221e3fdee0bb499ee6b3931d32e0dd248e67c7fb4796396fbf19356","assets/players/lineup-03.webp":"da12404f5be42b2f2c41758cd16c81bc7cf311b56719784506e7c7a78352f206","assets/players/lineup-04.webp":"8e337f62b8e45864e2a269076fb50890bf768d98b91a0721b1019e3aae725983","assets/players/lineup-05.webp":"da27b488acac6ecc60eeb7f6f0662751306bc7d5900e141126251e0c10e64248","assets/players/lineup-06.webp":"c2e7bc04d93a2729ddd1c461dba06962b360025d35bcccc9605c2a4f376dae06","assets/players/lineup-07.webp":"e3d6217e06279eeb31f18399d2b28b6b77ac0dfcad970a635b3b00299a9f90fa","assets/players/lineup-08.webp":"71747bdd5921de1d5df2f73b1fb94f53e8c33f7b289c02639222e26cdee13e1b","assets/players/lineup-09.webp":"aa2478b37908144b932eb6778a3b5aca0dd12b93e2fd1983e216b300e69c0c5c","assets/players/lineup-10.webp":"41b3141d1efc68ac798bbbc67a699dd265bef2ac25aaf2668af600556553833f","assets/players/lineup-11.webp":"53a0ef4c5cd29fe9a65746b98aa0e365eec921e4f4885102519c1db2442210a0","assets/pocket.css":"620f4ac92c91d00d21d6ab5745bf84de69d3060d130b4bbfced9f6b7fd3f09ab","assets/range.css":"bff6d69f1aabe3d2e785c5a861a9f69eff47f69e164710a2bebdb930676f06d8","assets/rivals/big_dave.webp":"1f712abceb24cc8a12d5d32bd24edc862fa31ef265deef5c8239294db5357041","assets/rivals/nervy_nigel.webp":"04c1944c2750b55be572bcb3e509783e16ad989eb34ec99b2e1b018d7f0987af","assets/rivals/pub_shark.webp":"7096d8a5679ed48e45ad683a57988684fecb9805b0ffb00dfddcffcd367a8bc0","assets/rivals/steady_eddie.webp":"fe8a913b5c50d09910bd4bb0d0a5fc9a0aee93dce6589920cdd899f3350b5d76","assets/rivals/treble_hunter.webp":"05efdee9ea1db6b493c386043ecbbbd5d48bb528a7c71d07d4e1f13585c67dd4","assets/route-book.css":"e2ac621730b46ddd7f45b8f666f3d90a110026411de2c8385ce8343ed6041c31","assets/scorer.css":"8e3eddaf4db0c5ad49c15a80eb936fedc3b5f36a52ecc8c68e1803ec8603227e","assets/scouting.css":"2cf6910e46094e360f904336520125c353860a60c30fabac606e1676dc1a6def","assets/season.css":"92a790733da93a7dd4345e91b0e5e0b1501e50792edbc0b0602c98c7b4d2bd7a","assets/stance.css":"1b23dc258a2aa76bfff4977740d22cf699a03586bef54e3941990c91c28902d1","assets/tour.css":"2f15817ddcb7653b7eaef8eb1aed4f0dd5373fb168bd943d3a555332a75e4bcb","assets/treble-table.css":"b8b4dcb5627ff8a563eabcbc3dfa3c28a4674f28fc5426c88901fe198d2bbe53","assets/twenty.css":"a290f2260380b8a6d3d01b3ea384e9bcbbff610ec063a023bf7a49b20a65229d","assets/voice-digests.json":"d8b6fd8cf56a5d282007c8d44854f2ecc377da71fcaa66a80506d97b4909d45c","assets/walk.css":"edb2eb179cb7e084b1f368f3d5bd1d629acec563aaa51313e5a3de1521c9bcb2","assets/wire-call.css":"9f1c0c9661d6b12972bdef1e9d806fe63049bf01694be2a0056b13e4414efcf1","manifest.webmanifest":"4addd9637aee13d356aae333cb70faabcde692f2b8e151c06799e7b8e632221e","src/audio/broadcast.mjs":"880e4be7180ba628c485bd47f90c5858f72eb222d2959ee1f3c9da130374d80f","src/audio/mix.mjs":"c9ae95b5c6bddcfc4fa1c47b6e43b5ffd97b086b08869d2c356c8e06d32475ff","src/audio/room.mjs":"b2c6cee518f17a039cf254ce84c076986874b3778cb58644cc5773de364f7736","src/audio/voices.mjs":"0e1b672708904bdab74fabac42222c024a9919f7c5abf5d9e6a4b010ed0587d4","src/bots.mjs":"77563b7d3dedb9af48e4b2a6c040758362f4f926d64c0c6e7f11f8654f610c9f","src/engine.mjs":"fb0e81ce0956f5ef2ac457d01a3d6ccfb1601e207831514b26f2a3fb168924bd","src/game/academy.mjs":"6f3bb5ef74a6b71b3da7e43fbaf1ff1bed7c398922ab1a776e82b0689de84203","src/game/actions.mjs":"2b74dfbf11dcaceb764985f0ee94e7b728611b86024eb49d68295b3864d0089c","src/game/black-white.mjs":"a5585c5588c2ffec2aed2436c266bc79b7740969815e249803afbef93edaa58a","src/game/board-advice.mjs":"6fee11f92dc7702c66dd5e5bd3069367a6974be6029233f6cf20e157126e4637","src/game/board-five.mjs":"c3c8ed07c03dd3a750ae8347e5a0db29827e54f616846a82fa49d17a2752843e","src/game/board-handoff.mjs":"14e97137fd1fa425468c398c6b5ae1aa2ff003d2444272f24071e8f3ea786aa9","src/game/board-routines.mjs":"3cbc4d4076231684914818d4f0959046c540ac283b441bc963db8af8fed629c9","src/game/board-tracker.mjs":"a7c2f005170c76873615e7a2b486670716d432c47d96d59396a4f23a932201f1","src/game/calls.mjs":"a44ba4d78cd88c1fb650d06a7fc29b6c9fff1fb9733bae285559d0a8840d6135","src/game/campaign.mjs":"6339a80cc80b00a58db143a3fde78fbcffa46e24372478920c6dcf9eb993d04e","src/game/chalk-duel.mjs":"13718ab846dbc3a9ecf8f1338ba83108b6d6a903533786b8275e7381c0a6e6b8","src/game/chase.mjs":"f10d42a1d22a04c091094ee3e876d92dd54b37e62af0242e60da413096136070","src/game/circuit.mjs":"8affa3a92451608d944dc83baad67f8e664eb45c4a943e1e085943ac2db46b21","src/game/closing-beds.mjs":"f36745a2dcf845db9d7f767e3db93b58a156ef58e27a0974a1388a3a5ccdf947","src/game/coach-routines.mjs":"6d83e9f0178381e8cc894daacd4b6b172ec9d8eb85c6a0b35f9be523fa9cc976","src/game/coach-tape.mjs":"57cbb17617c36a2aff0f67f446ffa5c0e43772054fac7723a939e38ba6ee7871","src/game/comeback.mjs":"885f034c6401a40de0eb55afa5763d036face49bef68d05d1d854273fa3553ff","src/game/commentary.mjs":"a229dbbdf874459a6ffd9fbd1096f06ec8995c82ee4b19cc28d95cc1f0894681","src/game/config.mjs":"21b97870c84a20823ca253520c59a7b6367c6d352f2ee09636223c732494cb68","src/game/delivery.mjs":"738cb24b7ee69b582c320e5a4cad288344348b4cb63c7092865a75f3099d14bd","src/game/draws.mjs":"6d7fa20288462d7443c64e7d070d096e7408f001b5be4f8831a486aebd21ce44","src/game/drill-book.mjs":"2a693db4d002a0dc69a3aae6fbb8955d411913e85f9363cab36b29a06e5093ce","src/game/drill-checkout.mjs":"af842731b27c4b572a646b4201b595ea58d40fab69d35773bd92cacf06348d1a","src/game/drill-clock.mjs":"c3e8be7ee0ae4adbb6605e6bf4d9dba044f5739b2637e0439a25c42b7b3e8ab9","src/game/drill-courses.mjs":"f1832fc1e7eba7cdbfb8ccfcf00a352fdce7dcda006b7c77a0a46595b59f16bb","src/game/drill-doubles.mjs":"7233d064f2843971771559893c513b85899e5edf8749a8886f3dcef4c1a88283","src/game/drill-events.mjs":"2fafd061e78893b5b3aa94289323a5aa1d8282b30d4b44eee83572af76121ee5","src/game/drill-finish.mjs":"167741b77e50c1685087c2c744f1a6fd8c6ccca3ba71d6b725494d5a3e260159","src/game/drill-grid.mjs":"72e78751c403e5bcae4848a1e467c8460d03110986b21e8f871056e1173367bf","src/game/drill-library.mjs":"b45041936bff5c7a2cde328a23e110db6caa6b4ad9834aa59422bf6cd0c0e0e7","src/game/drill-metrics.mjs":"e184d29dca98bba12696899fdf46e3b79c5452468d4c61dbd2020b3c6b0321dd","src/game/drill-partner.mjs":"f8a60f61b2ef7363e32e13a981b75d3e9898a5ef39bb50b6ece6e750c7b1a5df","src/game/drill-routes.mjs":"a08e1ec84daf76583db19b8928e3d2b1eacabe02ef11b4f9ff79f9476882939b","src/game/drill-save.mjs":"196c8e889818f986fe7d99cb4c5a1413e1a5e78a541f941a0269672f5c8d18ac","src/game/drill-scoring.mjs":"a00bcd958af9eb42355480b64e597f44d198b27f16562c13fef4221a69ad05d7","src/game/drill-session.mjs":"e4ded436fe06d99fec8d0266d94b15319c0e506bec597262dda3d284ce895a96","src/game/entry.mjs":"75e643eee23eed197e1293068788d66bed5e0a68167da946fba45172b30f3abe","src/game/exhibition.mjs":"fbf0a59777923e60c58b551fd22b64427da6fbf1d259acacfec164d869658c25","src/game/festival.mjs":"3db55cb31aebda6e567c0253e98471b930f30962482169bdef71dd02326dda63","src/game/field.mjs":"fc8b715952bd61ac7bd2182e6bc749ee5b67d9799cc816ec0ab0b5c720ea7999","src/game/film-geometry.mjs":"4dbebb44b6ba99acc8d1b06d72fd551e8a1bdbc5d4e8cf5895c21d4e195e8f78","src/game/film.mjs":"7dbf858110d0a5784bc6550df13f582608b359edd5b06569563a72e988d45a60","src/game/finish-course.mjs":"bbcc8da8ab987242add0133e3e2379fb1304b1054a7f7a7f6d89fa5f807a8c96","src/game/finish-progress.mjs":"d394c6fcfce015d3814a172581f760c366abf89eb22dbf96de42a9afb51dcfa5","src/game/first-visit.mjs":"4ff3bc779f2b78b08ac06cff354963e95e124c3b37763c65b0a5ba3fc696e5aa","src/game/five-note.mjs":"407d3555f1d5cb16d198aef20bcb3a1b0227945407edb96a68475a704fc5ea45","src/game/footwork.mjs":"9c5352830bc4f1275424ee57a4facbe1156baf83076bf5070ae2d6fabbdeae99","src/game/form-book.mjs":"c1ece5912b12036ba929d7bdbd592c122a2f1b41d242e10ccd5a575918affcf7","src/game/free-throw.mjs":"10e327be8b4212a8d93bde9e2633ff17b94fa68b0eb10fc9cec45db18ab740dd","src/game/gestures.mjs":"60b94602a12eebe4ed302e4587facf14c61e613c6920da6bddfc8e8e0a4ba7a1","src/game/grouping.mjs":"4f842d011b43147976f39cad1df6eaa332b50af257ab7ca94d4f747288e902bd","src/game/hold.mjs":"9b6ae49723efafe1532c0cd13071532694c6cf238fdb4854f6e0ea4616e10971","src/game/home-bot.mjs":"2765bf8495f7906b0b237817d9bc5acfee98c05777083fd26712ea1deb61355d","src/game/home-mark.mjs":"445a25265281bbcb4dceb7b88ad5a1246be409101711f1f27ed0e5c39b2c8b4a","src/game/home-save.mjs":"c55dfea546b53ffbb4e37d9b93a0890d2becdf5fa78c554f65d906627fe3dbef","src/game/houses.mjs":"bd16312e926793800046f567db668ca230d1caeb498f121fd88d846788218ec0","src/game/interval.mjs":"015fe9d5eb2ca317a7764e2479cbd2eb3a89c201103e09fbad413be172319ed4","src/game/last-dart.mjs":"f4b4f38b4dfb6f5c696584315c681842ebfd7b336722c492bfaf1bc4b735ca3c","src/game/lessons.mjs":"52e105902dca8612abb0aa5883f7fc7896acf37554854fca145daea365108b31","src/game/lie.mjs":"66dd1713a6136bad3265daf28de47477f622d859407671316f54734b137fc380","src/game/lingo.mjs":"9234fdef2d4e3fe571f212e5fc57ddfe16d95c43a2e2ec47530d60244ac6ccb6","src/game/locker.mjs":"12e454b822a7f3275ad7395e28ba1b1649b3acf9787052601746c5662f2726c6","src/game/markers.mjs":"b8000b7b3d3ce0e905e61bd41d97ac4d23b1bc6a80f60c9c28951fd5b949001a","src/game/mastery.mjs":"6e88e159e497d22ed258bdd68ded53cf356a62720680d4fd88d56a3eb0627f0d","src/game/match-routine.mjs":"34e7ff0299e11dfbcfe966491f5cbc77b156d5865443af07c932600abca4733b","src/game/nearest.mjs":"9c830c98c2fc70a9a93bbb839c4b013d69a3af9fec162b52b81bc921960477b2","src/game/orders.mjs":"177641d2dc9225cc75d18aa944b5b430a93dc619009763cd1f996493b5d42ac0","src/game/pace-trial.mjs":"bbaa44e434b1b205073963f2bc04cff885ff40b61689e64eff219f0c48482d76","src/game/pad-input.mjs":"59036419476f0986a5e85e10f032fe64a3aef0eb2d9cc1ef117e827c4d82f968","src/game/perfect.mjs":"dfca4809f9a4b210f3f39bc7ebdda8fa1d7b835cab95805f993f2ecd23f93f09","src/game/physical.mjs":"8936a4f0fff5a01e132fec69cf3e2c3e2ee3f7174d84832878e0faf7fa626a22","src/game/placement.mjs":"90e8d2c73f2dc19996a369922fd54ef300addacf1df43950ad0203ddb341799a","src/game/play-miss.mjs":"88a2f387632a1209d2b6a7a9423b8d21fa3f9518729e110452ca1e5195800572","src/game/practice-book.mjs":"809574d291787cb6f70daf94d1f11898f917dd15c7268722181349b0a460dc7b","src/game/pressure-lines.mjs":"12ffc5d801b3ea0f7899d3562fdf10fd5d1f96aa3e37def7570bce736a08b43f","src/game/pressure.mjs":"a073705078053a0fd074e597471fb86311ef163d2bf24c652aa85354b3c1e0c9","src/game/programme.mjs":"24eca9738273ec751cc9b9ee75f13bfad42850c662a93e6ef9b82a8586d8d64b","src/game/race.mjs":"144c657e5359a7ffb20f8bc4726c6170c65b70cb0e12d75132aee9e85de20e5c","src/game/range.mjs":"5a0e63970216a2ebd261b796a0e9b6c3fcfabc9243732d3c36f41860978f13ba","src/game/review.mjs":"de137fc29f6f8eea943b8079c2eb34836756a0be5fd6ea47b6df72a603031a16","src/game/rim-lessons.mjs":"d625b262e44499e491efcc07f9f1efaeaba015ebff4f6aac69947d96f5885ccd","src/game/rim-rounds.mjs":"dd873561a8aad0ef81444716ea045c30ce64780fdfa26c20acd7afa89d2b612a","src/game/rival-kit.mjs":"30acaa97ce04d384d56d3065cacc3d7a0b68249a15be9d283043cfe6eef40b61","src/game/rivalry.mjs":"ed6426fada1f5ccf8615042e693aa9fe2f4bc7484734d66a1bb6db870b53e85d","src/game/route-book.mjs":"5ba8502d27aba6ca70b3d288c7c446b48e7bdca2d4880f89dde87f729cb1a0f9","src/game/route-guide.mjs":"e2773dd7d198562aee331540b09a19eb9546659588c49c46e17fe7f2dfc1ff6b","src/game/routine.mjs":"42488aab76724357f932088f4299848b5e4904c1e82f03ffda75565b99e8844d","src/game/same-double.mjs":"06ab0d06401c0170dc7559fe91c3dd0dfe0d36cddc903c3d6eec48955924125c","src/game/score-entry.mjs":"7630591337a036c7b331ffbacda06ee2915d01fa11d1e91d2da7e21b600ff8aa","src/game/scorecard.mjs":"c04d55fca511cb6984e06d2a6f4d9a3be5154a7ea88eafc78610363e4767c31a","src/game/scouts.mjs":"51d7d0384d8a8c17c86e2a5056bb398b9204f0305e0a694f6ccf68a387469d61","src/game/season.mjs":"ec12beaef49950f4cd49e0d7d78fc5f86f6e7c26451cb16e946734f9d3f57bac","src/game/setup-trial.mjs":"82bc68580b331a001745b715509bf7b370e04ee0778d4d5cc103d9ac15b0cbda","src/game/splits.mjs":"05773a556dc8e44cd1f007170f5a459856e0df575d0e54e0d7a6eab87f8b3f13","src/game/tactics.mjs":"808cc26e77316a2ea2758ebdb483d7227a4b341876e63a2342cd59debfd3e92f","src/game/tempo.mjs":"427725a3a238100552fec6d34f45f36fde79b6dcf55191d0c3bf92cbbf29cd73","src/game/throw-coach.mjs":"683e62a0511d81964f6cdb2e7ff49bf9543b6d9aacb0952b5207186101318ea8","src/game/throw-cycle.mjs":"23f5f75a247e4e1c319a30c9e428b0dd68a51044863eb62cc11aac57bb63b3fe","src/game/transfer.mjs":"b475c8f5abd45d73c68889776a8195c0785a320df25b2364bb0db82365ff8b45","src/game/treble-bridges.mjs":"c7cf174cdfd46ff377e657464e893e136d07687195a81c0cf98539411ac26c6c","src/game/treble-table.mjs":"e14d7336b95a540382bc6f3295da678ad5118a34d2aaf9fe7552208580e37ee1","src/game/trophies.mjs":"8993eba5e1020e61b4c1313520745415d2ff60c5d6323ac82486ec89aed26571","src/game/visit-memory.mjs":"cc1dda840b7fd7843da1ba6eb5023f3eb15170e65cb4d62bb1272e2fbfe2e82d","src/game/visit-pace.mjs":"f75c147d7e2b26a117d7b76fd80899efce3053a8fad045497207513263ab83df","src/game/visitors.mjs":"a18d2d7b0ba0ba371b74b1b2fbee884ad39032fe620e34f31d491c9f1c7f9ade","src/game/wire-call.mjs":"ebcf3cbd259eec01a7d196fca6ad5c10a55c901d335c5a7c69321eb4156524c4","src/main.mjs":"523c7497b38e6ddc0105988f21fc4dfdb8904dc7e291402923c25d31f928ffe4","src/pro-routes.mjs":"8eae5705c41ceaa0d674690b853c5234ef857e7ebceb6d4a650a0aff7726e988","src/render/anatomy.mjs":"ceac3c87821cea177b73b7ccb663e46889d7e10f16695e5c18a67eb2141e1206","src/render/atmosphere.mjs":"39326db77da5d65d0dbb113ad1d42950d13410dadefab12ec84f3036ad34af45","src/render/backroom.mjs":"b2e46f19d2ef32525c9d1d35e2476b6eb9b0accde1d97d9fa8ff03d46d0a4b30","src/render/baize.mjs":"563746d66dbf4dd55aef59e6686f1e835626c46fa98efdfbab4f671233f89329","src/render/board-kit.mjs":"b505333ddecc411275870426b6411a61ab5c826a03bf6fef5204b4b58607c69c","src/render/body-block.mjs":"c2fb0790b828e16c1f118423521a7e6d412372472b845c25365e228d5ba43d29","src/render/booth-action.mjs":"c7cf80844420cf652667ec44246cb35fe6adf4457852ffcb43e8073fe59cb99e","src/render/booth-cast.mjs":"6eb174887122f8de5e8dbb8e921bcdc139e3217641e175b0f91280e8a138f076","src/render/booth-fits.mjs":"de50f78be13c5068f044effc78c0221918952a54b604a76350ce6575dba90d00","src/render/booth-groom.mjs":"e743149a5ea3c27cc9893a490e3afa35a822dc3556709839ce7139917b639cc0","src/render/booth-set.mjs":"de34ecaa90a3000e62deeec1ea299711b6ec7e67da2fe134765ec83777828c36","src/render/booth.mjs":"8496da2927b183582b2022df2a22f5a8b939115af8342f708ebf6c0d43b96869","src/render/changeover.mjs":"a767dc5f7c4dd40cdccf96ea0d18b988f80f8d9abb7571d80aa0c00cc3f44677","src/render/collect.mjs":"50fc5c8ea01073cd0a7b8b2f02de5fac15afe86eaaa4c6948ba039cc9edd43c0","src/render/dart-rig.mjs":"51673437fbac5168d08708d6bf52ac42c6e23507ebad77a28ebd6ae65043679d","src/render/decider.mjs":"895670726fa975dc542ad21c9481ca58770c5d9b1a1f63d5ea68c9693f1a9230","src/render/digits.mjs":"6013828576adfcfcbe84fff00584a40d434ee4ce251ddfeb978574f0f1696ab3","src/render/drape.mjs":"0743af013cea05a85be514cb55150b4bd6b6edd37328fa7ddab0c7a5315a0252","src/render/entrances.mjs":"737a85dea2e07386077eaf323c0cb9540c221b78d4e878c0262ad377cff90741","src/render/face.mjs":"487bbc1bccf1e07a8d35f91b41759b68a77afae3c59e6226e8454bcfa89c6a72","src/render/fit.mjs":"6c3cb41cf15469de59b91a2912d978569ccf89a81b285045f03fa9be5932d70e","src/render/flight.mjs":"ccb5de907c578ea4b2115089d68d424d1cbac1a26677a182cd4dcddd3ed3b3a4","src/render/form.mjs":"ca52d0dde0d92ae078ccec21965efd31d1e6b9db481dcdac3304bf423586818c","src/render/geometry.mjs":"edf1266580b8906773b4878adf5aa81cdf6fc1a13446b02d14666a84cc15b840","src/render/grip.mjs":"7ef50a289ab3a5a784129100d4ff94a7a392ff37994a79dd7d949fec02bad3ea","src/render/groom.mjs":"e93e4ce48467d3ed05d771baa267a75362f043e1d08a259bc1f12bad5ad6929b","src/render/hand.mjs":"11fe36d7ab9433081697c197ead6b8f5f7d2279e2019991a6cbe1c67708a4571","src/render/hold-view.mjs":"c38b18fe8d49d855ac606f7bf885e04065d5aca768ed1876065bc1486fcaaf27","src/render/home-ring.mjs":"bc4e90058df52f0fa4373625342addba1c07a37ca13fe7d90b6332dace1950a1","src/render/home-wall.mjs":"4123a1ef1b2081c48e965d5f2723ce03bd98f3c756aff7a42774e686977f59d7","src/render/impact.mjs":"3d47b36217639d28bd9a3ed957448cc6d0dc401849bceb3fb383627782651d6d","src/render/jersey.mjs":"5fd69b817834fd1a3820b46c070209f785a7c31441dfa65b7fb9944b13ae75f7","src/render/keepsakes.mjs":"6e9bdd75d3f5a5b59c719252e664d5fe745bde5653599fb78ac7fdf634e10b10","src/render/kit-light.mjs":"72696ee8ff24595d06f9424d57fc440df9123b78d44de77f0c710667eb590256","src/render/kit.mjs":"7ba198d1d13c742180e7e5d1c38a2a666ea51dd4cd36f46802e0285c74a8577e","src/render/landing-lens.mjs":"2e5fe0ec7f9e7b9d36c78e1ddd954ea3d3624e80a0f8ddb963c037e62c3a5d2c","src/render/lane-flight.mjs":"99bc2945d153ffc961455f53912e041c98e4e3a38fdcff837534aeabac65a552","src/render/lie-camera.mjs":"79cef381f299f64f274154e338cf38a1c7bcbb045973577db18c346c3b9ed7a1","src/render/lighting.mjs":"13c3183e320c4b29bbec047307c64251bd968e56b15c2f1494d959f9a1958f64","src/render/limbs.mjs":"a51e1842a349664c336253bce310197757801e39311d77ab65c9c64acdbcbd7f","src/render/marker.mjs":"e1ceb7d359a7c0b9c2e051d11aa2840f6c3a80bb0f4dda2eadba5eb6a3e5e44d","src/render/mini-studio.mjs":"68ee063e47cff9e372acbe6cfa90d75d6f9df5c80f3af06e5deb2e4f5b408458","src/render/mounts.mjs":"6778977a13666e93e64e6be3a847ba357208bfb57aa7cb6dab4aab9ec6a1b8c2","src/render/number-ring.mjs":"3a5c1cfa4e328c4d201d0c53de890e406ca0847e4a13ee2a91faa411e129dc01","src/render/paint.mjs":"c34954414d8d338559b12923e1c5169a52e3bce332f258935286bdda2c7ba3f7","src/render/pavilion.mjs":"5fd6725ef4a461ef53a95cdac7d638d45b25eaeac6159fdf837ca3deadc6b0c7","src/render/persona.mjs":"3965fe7c84139b9dca097e28fa210af73467e1bb4abba06183395a2f4ce6a9e0","src/render/pinch.mjs":"aeafe675514fa7931efb3ff4dd51c356d9767ebf923d0c0e6725d58c7ffcc840","src/render/players.mjs":"ba85b27f464b13d628e663666ffeb42e2fa6ed2f663f52bd01ab463b407edd9a","src/render/posture.mjs":"b619a67fd4c078ce908369d76cdfa92a34b51d79f02600d182ec9c9425aa4f1c","src/render/props.mjs":"18d26df8b181db743186fa168a847f94c5759d808a207f90ab2ae77484a406a2","src/render/quality.mjs":"9c913d3f9e8202f03157eace5de15704ee435831a432bb81a9d3292bc07bf3bb","src/render/reactions.mjs":"6290181ddb745b00c26f9cc8cb580e30a445abdffef6d1cb6830a2815994a3f9","src/render/respect.mjs":"c8163e681ecc47a8f7e7e94d0a39de56f52fa603d6c1b0f329f17073f7f8b64d","src/render/result-lens.mjs":"ff027ad38aebc560b6bbe9d259654cc1de771e2845bac798b41a45481ca22870","src/render/riff-hair.mjs":"fd65b30a7a88a252adf884a5392893c5cb3738bbc1919e76ce5356141d5c88d5","src/render/rival-dart.mjs":"50abc82fd6c2450736c63e16868daa81636ecb38c6415b09cd57dcc50660f302","src/render/runway.mjs":"7578e30d03145c6579639d4a7bd6803024563bd0621c3e75bee0333c3a65d9f0","src/render/scans.mjs":"7b73689420241a50a617158c95447da2ef11a2a416558da523911da72850a046","src/render/showcase.mjs":"966a123c96b685860f2328308bfa664d4b273b75e1fe632d269db4b4ce64b5c9","src/render/souvenirs.mjs":"bd4f2e2ad51b4c785b7f66e5ba1464bbc724839c030240e521ddbecd86773c4d","src/render/stroke.mjs":"f6a37a945f520c2538f95bfbd14f608ccfa017f91585deaaa01b26a9ed9a24f4","src/render/suspension.mjs":"5127fa81702655d285eb95a066750184767e202de8bdcb5d65483f7aa2ea34a4","src/render/tailor.mjs":"5cc481eb93ca5770f0d5c00045ba58bf5c5671719bc5515079cd76607449c82e","src/render/terrace.mjs":"46b5c366a6130c1a7e35ce127397c3c74d413d0b8bddbdc7dcceeb14bcd2cb71","src/render/textiles.mjs":"6441b183d6e18ca10baac6f1e9be70ae2b274cd16660c5804ce41c67c3af1c60","src/render/textures.mjs":"8c071fbe8118c430743df456cf3451e82e28d7ed6f0b451a6fc5053c4a7313c9","src/render/trousers.mjs":"3a944967b0ebb75394fed14732d0effa23ee4eeb5af10e3875ce88b814955d29","src/render/walk-on.mjs":"33b8c51baba4e3876b9bbed7c3ddb18b31db899cdf7996942a1c45ffd97f75cb","src/ui/academy-entry.mjs":"20d3c642cff15e306e49f30200d47609cb8663944a9a947c69693ab29d68daea","src/ui/academy.mjs":"f035ab18e9b0eaa016dc344d7eb3a8733a89b939bffc1a630eae804a541b8355","src/ui/banter.mjs":"72cf0c14b3b465b0e1c7514c09d1564db31256e5916fc59c12eb67b5c4c51d72","src/ui/board-card.mjs":"2ce23e3858abaeb05c782471026fec629b9e9dbc4a929dd3c22963b908635e61","src/ui/bulletin.mjs":"6ac6b54b955c56060102c141ba8a8792fe4d0ca920970f30333604a98f9e97a4","src/ui/cabinet.mjs":"9da6650708f3af265c3dd637151fc1c550d8074862bd5cfe51793309047132b8","src/ui/call-film.mjs":"143a741c7e10b84d7ff9426a2176ee33d5e6eabd95527e1eb43c19e9e19a99dc","src/ui/campaign.mjs":"268849c93e13dbbbfcafa915cb8b40aab912a87aafb7677270f499ce9eac5399","src/ui/cast.mjs":"1fb36a9603e837741cde087b8e359dbc9a04e3587b5463e9a85b996f15741ecd","src/ui/chalk-duel.mjs":"3e6bb44e99c59359924f24dd0f3134691635c4e61b68a3040821ab438a7a6420","src/ui/chalker.mjs":"c9b323a4bffc1f2d45e7a685abc8c28cdf0188bf49c3e2b8f6eaad4055b063a7","src/ui/chalkpad.mjs":"00c088ea8321c33ddbeb90bd06940a8451e38eae246ae894b8a723b315367e14","src/ui/chase-phone.mjs":"d582377ff5fbc52139e06f94c5b943add4992aeef6bff8f4c2dcf923e5844588","src/ui/club.mjs":"3bcb808c07e986d370e643f60fbd393a8a90ae7ffaff61c9568417fdbeefd57b","src/ui/coach-board.mjs":"ac19524673149d9f7f40d6fbc7eea5bc574f3582079639c2ecd65f87991ece6a","src/ui/coach-room.mjs":"2fc8558e60c21c77913b0293891c53d3de901735a223e965c8110e7d1daf3265","src/ui/collection.mjs":"a21b09ee7db062b0c2a306436f03ba976c22d16473e99a19301c236dabd5a33a","src/ui/commentary.mjs":"d38392b5ca996b0a0a504eb4f7aba91e8bdc61b2556320ed812ff78eaf504605","src/ui/cover-view.mjs":"7007b448a8fca56df00b16529575b5d7673b055f96cf63f1dd1ea979638ba3b1","src/ui/daily.mjs":"0f8db7d7041b46941cb7c1a51933f3c80f5d7e0cae77d962fea4d9da4c87d015","src/ui/diary.mjs":"d940d7a7d1378fc4c33ff009f8cdcf92eb3af805c52d7e52cff5eccae90911d9","src/ui/drill-desk.mjs":"7a1599b728b72bdee79ecf257c29bfcc753d4c643b3a99e143b7d2d3c1bfc7e2","src/ui/drill-phone.mjs":"1ffdedb6cca8f5efe2928988db05c84b42babf976036740d057e42a0514a4876","src/ui/events.mjs":"e7bfd1498cc27cfda9ce410a3442eab90177c4545bae70f6fe7fe6e52b5f5f15","src/ui/festival.mjs":"34623d7dd61e6f9e710627feafd6f085950fe5fc19fb429d2b1505a1dba5ef46","src/ui/film-example.mjs":"74001cacaa110c205e3c20cdaa5dfc10645ea5ed4090ad72935992c64972edf3","src/ui/film-marks.mjs":"f3c65d9a1e585119ec87128b939fdfcd99aa1e80d8020fd3b991ae82fcc708ec","src/ui/film-room.mjs":"96dca31567d3bd2c228d40e1147611529ed639616c03216d0627c61919c42ded","src/ui/film-study.mjs":"8a306583f871c354443c875b868ba6b8e48dd48b727032480dc8a623f408ac8d","src/ui/film.mjs":"3084ab6d7a6335666c60198a03175bc3ab5ecf5a16cec38bed354c54daae9150","src/ui/finish-class.mjs":"0c9e957adfe5e6ba74b08a3992aa0b863768f5301c28bfa01d4d70b7294a447d","src/ui/first-visit.mjs":"547e72ba4720fe071d72202870e2e0f9810e35203befe5c58898043627e1576f","src/ui/five-board.mjs":"7adc8af0c6ec0c339fe521243ebb8b81bd29064b5063c5177c97af2845057ffb","src/ui/footing.mjs":"0a60c2f156d5075c12ba3f3b571c3ff2cbcface15fd31c3ade07d594e973d0a9","src/ui/form-book.mjs":"fd18b4f1ac26a3565c27c2c3cc3c60fb2f7eaed41f7e445e29fe526b8a248d33","src/ui/foyer.mjs":"d1ca0866ab1ebfb15b6b6e09b837cb3bf8eb791bad94998d9aab5bcc29ecb0fb","src/ui/gamepad.mjs":"026da869cde5c195bb0dc560eb7f46ad132b5649d24dde89c84c8262881fc113","src/ui/gear.mjs":"4cbe192e2f8ecc52db1560eca050fb07f260232fad1d5bd89eeed329b904afb3","src/ui/golden44.mjs":"2b8c713c40eca61bb91ed096d56b3b6ff56e4d51060d5a5b53a4298c6b2239f5","src/ui/group.mjs":"db56322a90e3c9adba8732f13cb2998e99dae0939f96b62fcb1c4c5180b73af3","src/ui/hold.mjs":"ca11544bdc14cf828c93e3c37a49a66a27c5ae6d59beae3d5b5cb41e40289a00","src/ui/home-board.mjs":"6c1189cc1ddb6eb5312b098b7f1249324deb3074daf4429021440f27933a8225","src/ui/home-spot.mjs":"815223ecd3dd5b53dacd9e34db373cb9b7d29e3b2e594f7e0b97c34d814dd60c","src/ui/input-desk.mjs":"afa6f709e2b34f774f7ae86e4f7334c126859add5f71d5557e0c8d85c02c9079","src/ui/interval.mjs":"496b01a4556a5104d031c5528870dbcdbfe5b9acfb065a81d4c69ca2cb7ba07e","src/ui/lesson-guide.mjs":"c3263a85f87f0a55ac30553d948438d2b753c51db0b70bfc58b27de0bf791ebc","src/ui/lie.mjs":"082d648e4cb7110edddc20be7b30086bddbbad4480de600464168d7b7dc536c3","src/ui/locker.mjs":"42c8aa2960beae672c65faa92e4348688c83e085317d502d3ed289b19080569c","src/ui/matchroom.mjs":"54026184bcac04531a92839a679e4b3ed6af58fa24b62096cc6e2fa1ae1901f5","src/ui/optic.mjs":"e0faf974cc97db49a62ea4de8745c4ab75135bf90a8086c34da5682385e48d78","src/ui/pace-trial.mjs":"7c6b7a7442a5b2e044033813b994516c2f65029dd315314ec4f461cccb7608b9","src/ui/pad-nav.mjs":"b2b564a1f2bda4de42e8d6823c2b12c8f91cc34669f58f61a79b3a756f810689","src/ui/pause.mjs":"0fc231a4fefb2cb17d493c74a68a004fa2fef00688dcfb8430f384de02c0cc09","src/ui/perfect.mjs":"7b5ea2aebf2f06e63a877fec720c82b5016cd19321b99c90ab04a626d5a211b6","src/ui/play-miss.mjs":"d0ee7bf17436c0764c3d5e8f315395567c90bf448cff675e9787705ff47af983","src/ui/portraits.mjs":"b9290a8e3a805094f331be51b72092a5a5ceba9818a2b017136436f6e8ac3134","src/ui/practice-phone.mjs":"3e1317e0e58168a0c0b6f3b1d5f87cc9661c62cb76b4da2281e48e2d40f62f05","src/ui/pub-modes.mjs":"6d6e8340e6657fd800154b9b3816c865d860b580223390b00891bccb3a084505","src/ui/range.mjs":"28b62cce300bf035a67361b5d0cf6f45c7dabac7367351293c58fcdeb66c783f","src/ui/read-lie.mjs":"d98f26435daaddff4236034f7f2c50be397a2b9efeaf19e1df60a526fb59d79d","src/ui/real-oche.mjs":"89b1be63a8a53c6d501cb5a2325cf763c5736fd280fef86f634e19b74d09b00f","src/ui/rehearsal.mjs":"bb2bf603d96a65aa9b22eb6f141ced5e1bcbb50407749ab66791315465dde172","src/ui/review.mjs":"62b4da1c0129435f0223c807f7c35a7bc485ec10fbc60fa0e035d159090ee37f","src/ui/roster.mjs":"304134a8ea6d1340bbce22be31751b80fa3c5d50e4e26ae73f6634de8403a4c1","src/ui/scorecard.mjs":"f2669756a410de138473214fd4a182cb2e836379fdf6ef56498e3d7f70fc9517","src/ui/scorer.mjs":"7bf24e2319d94760eeb84aeb0269848d75d9812abee4e6a97b2b3d2c91fc7cbd","src/ui/season.mjs":"eeb1ea3b9e944cbbe9c019fcd4453aead5d911e049a09d13cc95b9d1deae76a0","src/ui/setup-diagram.mjs":"b1cae28f84b4bf7c5f72c040dd981f286457b05b586f213a5085256e10e81120","src/ui/sight.mjs":"bc981fd99ddd3cf868b09e4b40c7ee6297ba7baf2cddc3b3a96ba111f46a6220","src/ui/speaker.mjs":"b305972001bedd38409c29b532dfabae625f17b3ac527b839255bb000b016346","src/ui/stage.mjs":"4ce4eb479e4d686c464206c4537ca03ec010fc9bb6af4c076cf194bd5d332498","src/ui/stance.mjs":"62c5f0019882f25ec14a55d7f46b5a404ef6f76dac8cdc03966cba6914c88fcc","src/ui/throw-film.mjs":"5f87e847c410e4efae23a9660c12e2d94429786861d4efc116d3f133bc361d33","src/ui/transfer.mjs":"46632d9a90a2803dbee1fccd792d24054b5b3c3ff214103b60322142a6e29dbb","src/ui/treble-table.mjs":"46b98fa661242815eb1893250ea1d00ed082b0670a42ca682457e767434b5d46","src/ui/trev-portrait.mjs":"8915486cb6ab0724354e00e0d83e72ed2603b1f66d31abac90d6679a6dc60257","src/ui/trophies.mjs":"ddd7c4b1c191e8c94d5a6976a3a36a6406d7169055d0406307558e66b34ae127","src/ui/twenty.mjs":"babcb4b4595eb4e1be01279c812e414f8144f1b44ff698232bd3fb10f1745499","src/ui/venues.mjs":"7351a43b885f0901ff363e7e5b3c20836af4697d8180bc95f467b13027c0dd4e","src/ui/view-tip.mjs":"cbed9e9d83911e7ed119e583aaf1820bf107846973b5cc96c904c56c9f040bc6","src/ui/visit-lens.mjs":"8a5b3829d8e6a64d48ab65891660ac917f7aee84281fff3d2ac2f66efeddfde8","src/ui/visit.mjs":"0c06e6c8b19ff0fdcb5649be514cddc0e74b7b84073e19b269c9cf97a62aef2c","src/ui/wire-call.mjs":"d97eb9f3816ff3c2c82b2f206ac60ef311f219e67e620b1eb4d2d46b49bcb6b6","src/ui/world-ranking.mjs":"f2f55b5781b6965996273044a0c5601fbb958b42d84f8413db3c96b2569dd01d","vendor/three/three.module.min.mjs":"3e690ac7d180b0aadf0891bea39eec643e29e2d3e75c99b18689518665f69ba6"};
const CORE_PRECACHE_URLS = [
  './index.html',
  './oche_light.html',
  `./vendor/three/three.module.min.mjs?${CACHE_TAG}`,
  './manifest.webmanifest',
  `./assets/oche.css?${CACHE_TAG}`,
  `./assets/matchroom.css?${CACHE_TAG}`,
  `./src/game/orders.mjs?${CACHE_TAG}`,
  `./src/ui/matchroom.mjs?${CACHE_TAG}`,
  `./assets/nights.css?${CACHE_TAG}`,
  `./assets/matchroom/booth/pair.webp?${CACHE_TAG}`,
  `./assets/matchroom/booth/gallery.webp?${CACHE_TAG}`,
  `./assets/commentary.css?${CACHE_TAG}`,
  ...['ui/commentary','audio/broadcast','render/booth','render/booth-cast','render/booth-action','render/booth-fits','render/booth-groom','render/booth-set','game/calls','game/visit-memory','game/commentary','game/programme','game/draws','game/race','game/campaign','ui/campaign','ui/diary','ui/bulletin','game/throw-cycle','game/gestures','game/routine','game/footwork','ui/footing','render/board-kit','game/film','game/perfect','game/same-double','game/comeback','ui/film','ui/perfect','ui/call-film','ui/speaker','ui/visit','ui/film-study','game/circuit','game/visitors','game/tactics','game/scouts','ui/roster','ui/events','game/lingo','ui/banter','game/trophies','ui/trophies','game/season','game/scorecard','ui/scorecard','ui/season','game/festival','ui/festival'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./assets/cabinet.css?${CACHE_TAG}`,
  `./assets/season.css?${CACHE_TAG}`,
  `./src/ui/world-ranking.mjs?${CACHE_TAG}`,
  `./src/game/field.mjs?${CACHE_TAG}`,
  `./assets/calendar.css?${CACHE_TAG}`,
  `./assets/players.css?${CACHE_TAG}`,
  `./src/ui/portraits.mjs?${CACHE_TAG}`,
  `./assets/scouting.css?${CACHE_TAG}`,
  `./src/game/rivalry.mjs?${CACHE_TAG}`,
  `./src/game/pressure.mjs?${CACHE_TAG}`,
  `./src/game/pressure-lines.mjs?${CACHE_TAG}`,
  `./assets/walk.css?${CACHE_TAG}`,
  `./assets/range.css?${CACHE_TAG}`,
  `./assets/home-board.css?${CACHE_TAG}`,
  `./assets/drill-phone.css?${CACHE_TAG}`,
  `./assets/checks.css?${CACHE_TAG}`,
  `./src/game/physical.mjs?${CACHE_TAG}`,
  `./src/game/transfer.mjs?${CACHE_TAG}`,
  `./src/ui/transfer.mjs?${CACHE_TAG}`,
  `./src/game/houses.mjs?${CACHE_TAG}`,
  `./src/game/range.mjs?${CACHE_TAG}`,
  `./src/game/tempo.mjs?${CACHE_TAG}`,
  `./src/game/nearest.mjs?${CACHE_TAG}`,
  `./src/game/chase.mjs?${CACHE_TAG}`,
  `./src/game/pace-trial.mjs?${CACHE_TAG}`,
  `./src/game/throw-coach.mjs?${CACHE_TAG}`,
  `./src/game/coach-tape.mjs?${CACHE_TAG}`,
  `./src/game/board-routines.mjs?${CACHE_TAG}`,
  `./src/game/board-tracker.mjs?${CACHE_TAG}`,
  `./src/game/closing-beds.mjs?${CACHE_TAG}`,
  `./src/game/board-handoff.mjs?${CACHE_TAG}`,
  `./src/game/board-five.mjs?${CACHE_TAG}`,
  `./src/game/five-note.mjs?${CACHE_TAG}`,
  `./src/game/match-routine.mjs?${CACHE_TAG}`,
  `./src/game/board-advice.mjs?${CACHE_TAG}`,
  `./src/game/film-geometry.mjs?${CACHE_TAG}`,
  `./src/game/coach-routines.mjs?${CACHE_TAG}`,
  `./src/ui/chase-phone.mjs?${CACHE_TAG}`,
  `./src/ui/pace-trial.mjs?${CACHE_TAG}`,
  `./src/ui/coach-room.mjs?${CACHE_TAG}`,
  `./src/ui/film-room.mjs?${CACHE_TAG}`,
  `./src/ui/film-example.mjs?${CACHE_TAG}`,
  './assets/coaching/three-throws.mp4',
  `./src/ui/throw-film.mjs?${CACHE_TAG}`,
  `./src/ui/film-marks.mjs?${CACHE_TAG}`,
  `./src/ui/board-card.mjs?${CACHE_TAG}`,
  `./src/ui/five-board.mjs?${CACHE_TAG}`,
  `./src/ui/coach-board.mjs?${CACHE_TAG}`,
  `./src/ui/range.mjs?${CACHE_TAG}`,
  `./src/game/home-save.mjs?${CACHE_TAG}`,
  `./src/game/drill-book.mjs?${CACHE_TAG}`,
  `./src/game/drill-checkout.mjs?${CACHE_TAG}`,
  `./src/game/drill-clock.mjs?${CACHE_TAG}`,
  `./src/game/drill-courses.mjs?${CACHE_TAG}`,
  `./src/game/drill-doubles.mjs?${CACHE_TAG}`,
  `./src/game/drill-events.mjs?${CACHE_TAG}`,
  `./src/game/drill-finish.mjs?${CACHE_TAG}`,
  `./src/game/drill-grid.mjs?${CACHE_TAG}`,
  `./src/game/drill-library.mjs?${CACHE_TAG}`,
  `./src/game/drill-metrics.mjs?${CACHE_TAG}`,
  `./src/game/drill-partner.mjs?${CACHE_TAG}`,
  `./src/game/drill-routes.mjs?${CACHE_TAG}`,
  `./src/game/drill-save.mjs?${CACHE_TAG}`,
  `./src/game/drill-scoring.mjs?${CACHE_TAG}`,
  `./src/game/drill-session.mjs?${CACHE_TAG}`,
  `./src/game/free-throw.mjs?${CACHE_TAG}`,
  `./src/game/home-bot.mjs?${CACHE_TAG}`,
  `./src/game/home-mark.mjs?${CACHE_TAG}`,
  `./src/game/black-white.mjs?${CACHE_TAG}`,
  `./src/ui/home-board.mjs?${CACHE_TAG}`,
  `./src/ui/practice-phone.mjs?${CACHE_TAG}`,
  `./src/ui/drill-desk.mjs?${CACHE_TAG}`,
  `./src/ui/drill-phone.mjs?${CACHE_TAG}`,
  `./src/render/home-ring.mjs?${CACHE_TAG}`,
  `./src/render/home-wall.mjs?${CACHE_TAG}`,
  `./src/ui/group.mjs?${CACHE_TAG}`,
  ...['film-nine','film-wire','film-comeback','boards','palace','masters','blackpool','copper','coast','europe','tokyo','vegas','case','gallery','grandstand','ballroom','skytower','social','marquee','pavilion','entrance','podium','trophy','medals','honours','tour'].map(k=>`./assets/matchroom/${k}.webp`),
  `./assets/players/lineup-01.webp?${CACHE_TAG}`,
  `./assets/players/lineup-02.webp?${CACHE_TAG}`,
  `./assets/players/lineup-03.webp?${CACHE_TAG}`,
  `./assets/players/lineup-04.webp?${CACHE_TAG}`,
  `./assets/players/lineup-05.webp?${CACHE_TAG}`,
  `./assets/players/lineup-06.webp?${CACHE_TAG}`,
  `./assets/players/lineup-07.webp?${CACHE_TAG}`,
  `./assets/players/lineup-08.webp?${CACHE_TAG}`,
  `./assets/players/lineup-09.webp?${CACHE_TAG}`,
  `./assets/players/lineup-10.webp?${CACHE_TAG}`,
  `./assets/players/lineup-11.webp?${CACHE_TAG}`,
  `./assets/players/dot.webp?${CACHE_TAG}`,
  './assets/matchroom/club.webp',
  './assets/matchroom/home.webp',
  './assets/matchroom/showtime.webp',
  `./assets/tour.css?${CACHE_TAG}`,
  `./src/game/delivery.mjs?${CACHE_TAG}`,
  `./src/game/route-guide.mjs?${CACHE_TAG}`,
  `./src/game/form-book.mjs?${CACHE_TAG}`,
  `./src/ui/form-book.mjs?${CACHE_TAG}`,
  `./assets/analysis.css?${CACHE_TAG}`,
  `./src/render/riff-hair.mjs?${CACHE_TAG}`,
  `./src/game/lie.mjs?${CACHE_TAG}`,
  `./src/game/markers.mjs?${CACHE_TAG}`,
  `./src/render/lie-camera.mjs?${CACHE_TAG}`,
  `./src/ui/lie.mjs?${CACHE_TAG}`,
  `./assets/lie.css?${CACHE_TAG}`,
  `./src/game/visit-pace.mjs?${CACHE_TAG}`,
  `./src/game/entry.mjs?${CACHE_TAG}`,
  `./assets/pad.css?${CACHE_TAG}`,
  `./src/game/pad-input.mjs?${CACHE_TAG}`,
  `./src/ui/gamepad.mjs?${CACHE_TAG}`,
  `./src/ui/pad-nav.mjs?${CACHE_TAG}`,
  `./src/ui/input-desk.mjs?${CACHE_TAG}`,
  `./src/ui/view-tip.mjs?${CACHE_TAG}`,
  `./assets/home-spot.css?${CACHE_TAG}`,
  `./src/ui/home-spot.mjs?${CACHE_TAG}`,
  `./src/game/score-entry.mjs?${CACHE_TAG}`,
  `./src/game/setup-trial.mjs?${CACHE_TAG}`,
  `./src/ui/setup-diagram.mjs?${CACHE_TAG}`,
  `./assets/first-visit.css?${CACHE_TAG}`,
  `./src/game/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/first-visit.mjs?${CACHE_TAG}`,
  `./src/ui/stance.mjs?${CACHE_TAG}`,
  `./src/ui/read-lie.mjs?${CACHE_TAG}`,
  `./assets/stance.css?${CACHE_TAG}`,
  `./assets/hold.css?${CACHE_TAG}`,
  `./assets/coach.css?${CACHE_TAG}`,
  `./assets/film-room.css?${CACHE_TAG}`,
  `./src/game/hold.mjs?${CACHE_TAG}`,
  `./src/ui/hold.mjs?${CACHE_TAG}`,
  `./src/render/hold-view.mjs?${CACHE_TAG}`,
  `./assets/gear.css?${CACHE_TAG}`,
  `./src/render/kit-light.mjs?${CACHE_TAG}`,
  `./src/ui/gear.mjs?${CACHE_TAG}`,
  `./assets/route-book.css?${CACHE_TAG}`,
  `./assets/finish-class.css?${CACHE_TAG}`,
  `./src/ui/finish-class.mjs?${CACHE_TAG}`,
  `./src/game/rim-lessons.mjs?${CACHE_TAG}`,
  `./src/game/treble-bridges.mjs?${CACHE_TAG}`,
  `./src/game/finish-progress.mjs?${CACHE_TAG}`,
  `./src/game/rim-rounds.mjs?${CACHE_TAG}`,
  `./src/game/finish-course.mjs?${CACHE_TAG}`,
  `./src/ui/visit-lens.mjs?${CACHE_TAG}`,
  `./src/render/mini-studio.mjs?${CACHE_TAG}`,
  `./src/game/rival-kit.mjs?${CACHE_TAG}`,
  `./src/render/rival-dart.mjs?${CACHE_TAG}`,
  `./src/game/route-book.mjs?${CACHE_TAG}`,
  `./src/game/last-dart.mjs?${CACHE_TAG}`,
  `./src/game/practice-book.mjs?${CACHE_TAG}`,
  `./src/ui/treble-table.mjs?${CACHE_TAG}`,
  `./src/game/treble-table.mjs?${CACHE_TAG}`,
  `./assets/treble-table.css?${CACHE_TAG}`,
  `./src/ui/cover-view.mjs?${CACHE_TAG}`,
  ...['wire-call','play-miss','chalk-duel'].flatMap(id=>[
    `./src/game/${id}.mjs?${CACHE_TAG}`,
    `./src/ui/${id}.mjs?${CACHE_TAG}`,
    `./assets/${id}.css?${CACHE_TAG}`
  ]),
  `./assets/twenty.css?${CACHE_TAG}`,
  `./src/ui/twenty.mjs?${CACHE_TAG}`,
  `./src/game/placement.mjs?${CACHE_TAG}`,
  `./src/game/splits.mjs?${CACHE_TAG}`,
  `./src/game/review.mjs?${CACHE_TAG}`,
  `./src/ui/review.mjs?${CACHE_TAG}`,
  ...['game/academy','game/actions','ui/academy','ui/stage','ui/sight','game/lessons','ui/lesson-guide','ui/rehearsal','render/players','render/lane-flight','render/pavilion','render/marker','render/decider','render/changeover','render/collect','render/respect','render/baize','render/fit','render/body-block','render/drape','render/tailor','render/textiles','render/trousers','render/posture','render/walk-on','render/runway','render/anatomy','render/digits','render/form','render/face','render/scans','render/paint','render/persona','render/groom','render/limbs','render/hand','render/grip','render/pinch','render/flight','render/stroke','render/jersey','render/keepsakes','render/suspension','render/atmosphere','render/terrace','render/backroom','render/kit','render/mounts','render/props','render/souvenirs','render/entrances','render/reactions'].map(k=>`./src/${k}.mjs?${CACHE_TAG}`),
  `./src/render/result-lens.mjs?${CACHE_TAG}`,
  `./src/render/landing-lens.mjs?${CACHE_TAG}`,
  `./src/ui/optic.mjs?${CACHE_TAG}`,
  `./src/ui/cabinet.mjs?${CACHE_TAG}`,
  `./src/game/exhibition.mjs?${CACHE_TAG}`,
  ...['sal','silk','dot','flash','kit','ice','gauge','chip','rory','len','mo','nell','marge','pip','brock','ida','reg','vera','basil','ezra','dino','nora','eli','pearl','rhea','frank','gus','ada','raf','pat','stan','ivy','vito','flo','tess','alf','joy','lex','remy','zap','sid','riff'].map(k=>`./assets/exhibition/${k}.webp?${CACHE_TAG}`),
  `./assets/matchroom/sunday.webp?${CACHE_TAG}`,
  `./assets/matchroom/league.webp?${CACHE_TAG}`,
  './assets/matchroom/arena.webp',
  `./assets/matchroom/arena.webp?${CACHE_TAG}`,
  `./assets/club.css?${CACHE_TAG}`,
  `./src/ui/academy-entry.mjs?${CACHE_TAG}`,
  `./src/ui/club.mjs?${CACHE_TAG}`,
  `./src/ui/scorer.mjs?${CACHE_TAG}`,
  `./src/ui/foyer.mjs?${CACHE_TAG}`,
  './assets/matchroom/flight.webp',
  './assets/matchroom/snug.webp',
  `./assets/matchroom/snug.webp?${CACHE_TAG}`,
  ...['anton','barlow-condensed','manrope','caveat','fraunces','jetbrains-mono'].map(font => `./assets/matchroom/${font}.woff2`),
  './assets/favicon.svg',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/matchroom/spares.webp',
  './assets/matchroom/walnut.webp',
  `./assets/matchroom/walnut.webp?${CACHE_TAG}`,
  './assets/voice-digests.json',
  `./src/main.mjs?${CACHE_TAG}`,
  `./src/engine.mjs?${CACHE_TAG}`,
  `./src/pro-routes.mjs?${CACHE_TAG}`,
  `./src/bots.mjs?${CACHE_TAG}`,
  `./src/game/config.mjs?${CACHE_TAG}`,
  `./src/ui/interval.mjs?${CACHE_TAG}`,
  `./src/game/interval.mjs?${CACHE_TAG}`,
  `./src/game/locker.mjs?${CACHE_TAG}`,
  `./src/ui/locker.mjs?${CACHE_TAG}`,
  `./src/ui/venues.mjs?${CACHE_TAG}`,
  `./assets/locker.css?${CACHE_TAG}`,
  `./assets/navigation.css?${CACHE_TAG}`,
  `./assets/case.css?${CACHE_TAG}`,
  `./assets/finish.css?${CACHE_TAG}`,
  `./assets/broadcast.css?${CACHE_TAG}`,
  `./assets/foyer.css?${CACHE_TAG}`,
  `./assets/match.css?${CACHE_TAG}`,
  `./assets/scorer.css?${CACHE_TAG}`,
  `./assets/pocket.css?${CACHE_TAG}`,
  `./assets/oche-view.css?${CACHE_TAG}`,
  `./src/ui/pause.mjs?${CACHE_TAG}`,
  `./src/ui/collection.mjs?${CACHE_TAG}`,
  `./src/render/showcase.mjs?${CACHE_TAG}`,
  `./src/game/mastery.mjs?${CACHE_TAG}`,
  `./src/audio/mix.mjs?${CACHE_TAG}`,
  `./src/audio/room.mjs?${CACHE_TAG}`,
  `./assets/music/ambience/crowd.mp3?${CACHE_TAG}`,
  `./assets/matchroom/terrace.mp3?${CACHE_TAG}`,
  `./src/game/grouping.mjs?${CACHE_TAG}`,
  `./src/audio/voices.mjs?${CACHE_TAG}`,
  `./src/ui/cast.mjs?${CACHE_TAG}`,
  `./src/ui/trev-portrait.mjs?${CACHE_TAG}`,
  `./src/ui/real-oche.mjs?${CACHE_TAG}`,
  `./src/ui/daily.mjs?${CACHE_TAG}`,
  `./src/ui/chalker.mjs?${CACHE_TAG}`,
  `./src/ui/chalkpad.mjs?${CACHE_TAG}`,
  `./src/ui/golden44.mjs?${CACHE_TAG}`,
  `./src/ui/pub-modes.mjs?${CACHE_TAG}`,
  `./src/render/textures.mjs?${CACHE_TAG}`,
  `./src/render/number-ring.mjs?${CACHE_TAG}`,
  `./src/render/geometry.mjs?${CACHE_TAG}`,
  `./src/render/lighting.mjs?${CACHE_TAG}`,
  `./src/render/quality.mjs?${CACHE_TAG}`,
  `./src/render/dart-rig.mjs?${CACHE_TAG}`,
  `./src/render/impact.mjs?${CACHE_TAG}`,
  ...['trev','kev','bev'].flatMap(who => ['hype','neutral','proud','tease'].map(face => `./assets/cast/${who}_${face}.webp?${CACHE_TAG}`)),
  './assets/cast/trev_neutral.webp',
  './assets/cast/trev_proud.webp',
  './assets/cast/trev_tease.webp',
  './assets/cast/trev_hype.webp',
  './assets/cast/bev_neutral.webp',
  './assets/cast/bev_proud.webp',
  './assets/cast/bev_tease.webp',
  './assets/cast/bev_hype.webp',
  './assets/cast/kev_neutral.webp',
  './assets/cast/kev_proud.webp',
  './assets/cast/kev_tease.webp',
  './assets/cast/kev_hype.webp',
  `./assets/rivals/big_dave.webp?${CACHE_TAG}`,
  `./assets/rivals/steady_eddie.webp?${CACHE_TAG}`,
  `./assets/rivals/nervy_nigel.webp?${CACHE_TAG}`,
  `./assets/rivals/treble_hunter.webp?${CACHE_TAG}`,
  `./assets/rivals/pub_shark.webp?${CACHE_TAG}`,
  `./assets/music/a1_east_end_rhodes.mp3?${CACHE_TAG}`,
  `./assets/music/a2_velvet_b3_soul.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_ally_pally.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_boozer.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_league.mp3?${CACHE_TAG}`,
  `./assets/music/ambience/pub_sunday.mp3?${CACHE_TAG}`,
  `./assets/music/b1_sunday_acoustic.mp3?${CACHE_TAG}`,
  `./assets/music/b2_mile_end_twotone.mp3?${CACHE_TAG}`,
  `./assets/music/c1_velvet_80s_juke.mp3?${CACHE_TAG}`,
  `./assets/music/c2_ally_pally_walkon.mp3?${CACHE_TAG}`,
];

async function pool(list, job) {
  const queue = list.slice();
  let failure;
  async function next() {
    while (!failure&&queue.length) {
      try{await job(queue.shift());}catch(error){failure=error;}
    }
  }
  await Promise.all(Array.from({length:5}, next));
  if(failure)throw failure;
}

// Read a take once. The cache and the player receive the bytes we
// actually hashed, without holding open a second branch of the stream.
async function verifiedBytes(response,expected){
  if(!response?.ok||!expected)return null;
  const bytes=await response.arrayBuffer();
  const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
  const hex=Array.from(hash,n=>n.toString(16).padStart(2,'0')).join('');
  return hex===expected?bytes:null;
}
function buffered(response,body){
  const result=new Response(body,{status:response.status,statusText:response.statusText,headers:response.headers});
  // fetch already decompressed the body. Wire lengths may no longer match.
  for(const name of ['content-encoding','content-length','transfer-encoding'])result.headers.delete(name);
  return result;
}
// A brief edge failure should not cost a whole installation. Retry only
// the affected request, once. Honour backoff longer than 2s by deferring.
async function download(url){
  let response;
  try{
    response=await fetch(url,{cache:'no-cache'});
    if(![408,429,500,502,503,504].includes(response.status))return response;
  }catch(error){
    if(self.navigator?.onLine===false)throw error;
  }
  const hint=response?.headers.get('retry-after');
  const delay=hint?Number(hint)*1000:600;
  if(!Number.isFinite(delay)||delay>2000)return response;
  await new Promise(resolve=>setTimeout(resolve,Math.max(delay,250)));
  return fetch(url,{cache:'reload'});
}
async function put(cache,url,digest,prior){
  const expected=digest||coreHashes[url.slice(2).split('?')[0]];
  // A cache hit from a previous release is just a candidate. An exact
  // match avoids downloading the same artwork and music on every update.
  if(prior&&expected){
    const saved=await prior.match(url,{ignoreSearch:true});
    const bytes=await verifiedBytes(saved,expected);
    if(bytes)return cache.put(url,buffered(saved,bytes));
  }
  const response=await download(url);
  if(!response.ok||response.redirected)throw new Error('Missing game file '+url);
  const type=response.headers.get('content-type')||'';
  if(type.includes('text/html')&&!url.endsWith('.html'))throw new Error('Invalid game file '+url);
  if(expected){
    const bytes=await verifiedBytes(response,expected);
    if(!bytes)throw new Error('Incomplete game file '+url);
    return cache.put(url,buffered(response,bytes));
  }
  if(url.endsWith('.html')||url.includes('.mjs?')){
    const code=await response.text();
    const wrong=[...code.matchAll(/\.(?:mjs|css|webp|mp3)\?(v=\d+)/g)].some(m=>m[1]!==CACHE_TAG);
    if(wrong||url.endsWith('.html')&&!code.includes('src/main.mjs?'+CACHE_TAG+'"'))throw new Error('Inconsistent game version '+url);
    return cache.put(url,buffered(response,code));
  }
  await cache.put(url,response);
}
const directory='./assets/trev_voice/';
const voiceUrl=id=>directory+id+'.mp3?'+CACHE_TAG;
async function voiceBank(cache){
  return (await cache.match('./assets/voice-digests.json')).json();
}
async function olderKeys(){
  const version=key=>Number(key.slice(prefix.length+1));
  const keys=(await caches.keys()).filter(key=>key.startsWith(prefix+'v')&&version(key)<version(CACHE_NAME));
  return keys.sort((a,b)=>version(b)-version(a));
}
async function keepDownloads(cache,keys){
  if(!keys.length)return;
  const bank=await voiceBank(cache);
  const carried=new Set();
  for(const key of keys){
    const old=await caches.open(key);
    const files=(await old.keys()).map(r=>new URL(r.url)).filter(url=>url.href.startsWith(new URL(directory,scope).href));
    const ids=new Set(files.map(url=>url.pathname.split('/').pop().replace(/\.mp3$/,'')));
    // Only migrate opted-in or played files. Download a replacement
    // when an earlier recording with the same name has different bytes.
    const before=await old.match('./assets/voice-digests.json')||await old.match('./assets/trev_voice/manifest.json');
    const oldData=before?await before.json().catch(()=>null):null;
    const required=Object.keys(oldData?.clips||oldData||{}).filter(id=>Object.hasOwn(bank,id));
    const full=required.length>0&&required.every(id=>ids.has(id));
    const keep=Object.keys(bank).filter(id=>(full||ids.has(id))&&!carried.has(id));
    await pool(keep,async id=>{
      const url=voiceUrl(id);
      const prior=await old.match(url,{ignoreSearch:true});
      const bytes=await verifiedBytes(prior,bank[id]);
      if(bytes)await cache.put(url,buffered(prior,bytes));
      else await put(cache,url,bank[id]);
      carried.add(id);
    });
  }
}
// A republish with an unchanged version must never start writing into the
// running worker's cache. Old incomplete generations may be retried.
async function checkTarget(){
  const active=self.registration.active;
  if(!active||!(await caches.keys()).includes(CACHE_NAME))return;
  const tag=await new Promise(resolve=>{
    const channel=new MessageChannel();
    const timer=setTimeout(()=>{channel.port1.close();resolve(null);},3000);
    channel.port1.onmessage=({data})=>{clearTimeout(timer);channel.port1.close();resolve(data);};
    active.postMessage('version',[channel.port2]);
  });
  if(!tag||tag===CACHE_TAG)throw new Error('Use a new game version');
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    await checkTarget();
    const cache=await caches.open(CACHE_NAME);
    try{
      const keys=await olderKeys();
      const prior=keys.length?await caches.open(keys[0]):null;
      await pool(CORE_PRECACHE_URLS,url=>put(cache,url,null,prior));
      await keepDownloads(cache,keys);
    }catch(error){
      // The pool has drained. Incomplete releases must not be mistaken
      // for installed games by the next upgrade.
      await caches.delete(CACHE_NAME);
      throw error;
    }
    await self.skipWaiting();
  })());
});
// Keep one previous release for open matches. Release its storage when
// a single current document checks in. Leave future installs alone.
async function retire(currentId){
  const previous=await olderKeys();
  if(!previous.length)return;
  const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  if(tabs.some(tab=>tab.id!==currentId&&tab.url.startsWith(scope.href)))previous.shift();
  await Promise.all(previous.map(key=>caches.delete(key)));
}
self.addEventListener('activate',event=>{
  event.waitUntil(retire().then(()=>self.clients.claim()));
});

let downloading=null;
async function status(cache,download,report,repair=false) {
  // A registration can survive the loss of cached game files. Recover
  // only missing files on request, with the same checks as an install.
  const existing=new Set((await cache.keys()).map(r=>r.url));
  const missing=CORE_PRECACHE_URLS.filter(url=>!existing.has(new URL(url,scope).href));
  if(missing.length){
    if(!repair)return report({state:'incomplete'});
    await pool(missing,url=>put(cache,url));
    return status(cache,false,report);
  }
  const bank=await voiceBank(cache);
  const list=Object.keys(bank);
  const remaining=list.filter(id=>!existing.has(new URL(voiceUrl(id),scope).href));
  const total=list.length;
  let saved=total-remaining.length;
  if(download&&remaining.length){
    if(!downloading){
      downloading=pool(remaining,async id=>{
        try{await put(cache,voiceUrl(id),bank[id]);saved++;}
        catch{/* Misses are counted after the batch and can be retried. */}
        if(saved%14===0)report({state:'progress',saved,total});
      }).finally(()=>{downloading=null;});
    }
    await downloading;
    return status(cache,false,report);
  }
  report({state:'ready',saved,total});
}
self.addEventListener('message',event=>{
  if(event.data==='running:'+CACHE_TAG&&event.source?.id){
    event.waitUntil(retire(event.source.id));
    return;
  }
  if(event.data==='version'&&event.ports[0]){
    event.ports[0].postMessage(CACHE_TAG);
    return;
  }
  if(!['voice-status','keep-voices','repair-game'].includes(event.data)||!event.ports[0])return;
  const report=data=>event.ports[0].postMessage(data);
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache=>status(cache,event.data==='keep-voices',report,event.data==='repair-game'))
    .catch(()=>report({state:'unavailable'})));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!req.url.startsWith(scope.href)||req.headers.has('range'))return;
  const url=new URL(req.url);
  const local=url.pathname.slice(scope.pathname.length);
  const navigate=['','index.html','oche_light.html'].includes(local);
  if(!navigate&&!/^(assets\/|src\/|vendor\/|manifest\.webmanifest$)/.test(local))return;
  event.respondWith((async()=>{
    const tag=url.searchParams.get('v');
    if(!navigate&&tag&&tag!==CACHE_TAG.slice(2)){
      // A page already at the board must not receive the next release's
      // code under its old URL. An old voice is usable only by its digest.
      if(!/^\d+$/.test(tag)||Number(tag)>Number(CACHE_TAG.slice(2)))return fetch(req);
      const cacheName=prefix+'v'+tag;
      const old=await caches.match(req,{cacheName});
      if(old)return old;
      const id=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local)?.[1];
      if(id){
        const bank=await caches.match(new URL('assets/voice-digests.json',scope),{cacheName});
        const expected=bank&&(await bank.json())[id];
        if(expected){
          const response=await fetch(req);
          const bytes=await verifiedBytes(response,expected);
          if(bytes)return buffered(response,bytes);
        }
      }
      return new Response('',{status:409});
    }
    const cache=await caches.open(CACHE_NAME);
    // An HTML document belongs to its matching modules and assets.
    const cached=await cache.match(navigate?'./'+(local||'index.html'):req);
    if(cached)return cached;
    try{
      const response=await fetch(req);
      if(response.ok&&!response.redirected&&url.searchParams.get('v')===CACHE_TAG.slice(2)){
        const voice=/^assets\/trev_voice\/([\w-]+)\.mp3$/.exec(local);
        if(voice||coreHashes[local]){
          const expected=voice?(await voiceBank(cache))[voice[1]]:coreHashes[local];
          if(!expected)return response;
          const bytes=await verifiedBytes(response,expected);
          if(!bytes)return new Response('',{status:502});
          try{await cache.put(req,buffered(response,bytes));}catch{/* playback still works when storage is full */}
          return buffered(response,bytes);
        }
        try{await cache.put(req,response.clone());}catch{/* quota reached */}
      }
      return response;
    }catch{
      return await cache.match(req,{ignoreSearch:true})||new Response('',{status:504});
    }
  })());
});
